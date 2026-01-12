import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validateEnv } from './config/env.config';
import { OrchestratorModule } from './agents/orchestrator/orchestrator.module';
import { DebuggerModule } from './agents/debugger/debugger.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
    }),
    OrchestratorModule,
    DebuggerModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
