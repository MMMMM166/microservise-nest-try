
import { Injectable, OnModuleInit } from '@nestjs/common';
import * as nats from 'nats';

interface RequestMessage {
  requestid: string;
  cmd: string;
  meta: any;
  payload: any;
}

interface ResponseMessage {
  requestid: string;
  meta: any;
  payload: any;
}
@Injectable()
export class NatsService implements OnModuleInit { 
  private nc: nats.NatsConnection;

    async onModuleInit() {
    try {
      console.log('Starting NATS connection...');
      const natsUrl = process.env.NATS_URL || 'nats://localhost:4222';
      this.nc = await nats.connect({ servers: natsUrl });
      console.log('Connected to NATS');

      const sub = this.nc.subscribe('core.income.request');
      console.log('Listening on core.income.request...');

      for await (const msg of sub) {
        this.handleRequest(msg);
      }

    } catch (err) {
      console.error('Failed to connect to NATS:', err);
    }
  }

private async handleRequest(msg: nats.Msg) {
  try {
    const req: RequestMessage = JSON.parse(new TextDecoder().decode(msg.data));
    console.log('Received request:', req);

    let responsePayload: any = {};

    if (req.cmd === 'hello') {
      const out = req.payload?.out || 'default';
      responsePayload = { text: out };
    } else if (req.cmd === 'iam') { 
      responsePayload = { name: 'John' }; 
    } else {
      responsePayload = { error: `Unknown command: ${req.cmd}` };
    }

    const resp: ResponseMessage = {
      requestid: req.requestid,
      meta: req.meta || {},
      payload: responsePayload,
    };

    // Проверяем reply-to
    if (!msg.reply) {
      console.error('No reply-to topic. Cannot send response.');
      return;
    }

    const replyTo = msg.reply;
    this.nc.publish(replyTo, JSON.stringify(resp));
    console.log('Sent response:', resp);

  } catch (err) {
    console.error('Error processing request:', err);
  }
}
}