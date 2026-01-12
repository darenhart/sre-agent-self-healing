import { Module } from '@nestjs/common';
import { DebuggerService } from './debugger.service';

@Module({
  providers: [DebuggerService],
  exports: [DebuggerService],
})
export class DebuggerModule {}
