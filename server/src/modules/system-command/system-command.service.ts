// src/modules/system/system.service.ts
import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SystemStatus } from '@/entities/system-status.entity';
import { Process } from '@entities/process.entity';
import { User } from '@entities/user.entity';
//import delay from '@/common/utils/delay';

@Injectable()
export class SystemCommandService {
  private readonly logger = new Logger(SystemCommandService.name);

  constructor(
    @InjectRepository(SystemStatus)
    private readonly systemStatusRepo: Repository<SystemStatus>,
    @InjectRepository(Process)
    private readonly processRepo: Repository<Process>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}
  // TODO: 사용자별 systemStatus 지원
  async bootSystem() {
    let status = await this.systemStatusRepo.findOne({ where: {} });

    if (!status) {
      status = this.systemStatusRepo.create();
    }

    status.isBooted = true;
    status.isFileSystemMounted = true;
    status.isNetworkOnline = true;
    status.isUserSessionActive = true;
    status.lastEvent = 'boot';
    status.kernelInfo = {
      version: '0.1.0-sim',
      uptime: 0,
      loadAvg: [0, 0, 0],
    };

    // init 프로세스 생성 생략

    await this.systemStatusRepo.save(status);

    //await delay(1000); // 부팅에 1초 걸리는 시뮬레이션
    // TODO: 테스트 중엔 필요없음, 팀원끼리 상의해서 폴링에 필요한 적정 대기시간 주기

    return {
      status: 200,
      message: 'System booted successfully.',
      timestamp: new Date(),
    };
  }

  async shutdownSystem(username?: string) {
    const system = await this.systemStatusRepo.findOne({ where: {} });

    if (!system || !system.isBooted) {
      throw new HttpException('System not booted', HttpStatus.BAD_REQUEST);
    }

    // 유저 프로세스 종료 + 삭제
    if (username) {
      const user = await this.userRepo.findOne({ where: { username } });
      this.logger.log(user);

      if (user) {
        await this.terminateProcesses(user.id);
      }
    }

    system.isBooted = false;
    system.isFileSystemMounted = false;
    system.isNetworkOnline = false;
    system.isUserSessionActive = false;
    system.activeProcesses = 0;
    system.activeWindows = 0;
    system.lastEvent = 'shutdown';

    await this.systemStatusRepo.save(system);

    //await delay(1000); // 종료에 1초 걸리는 시뮬레이션
    // TODO: 테스트 중엔 필요없음, 팀원끼리 상의해서 폴링에 필요한 적정 대기시간 주기

    return {
      status: 200,
      message: 'System shutdown successfully.',
      timestamp: new Date(),
    };
  }

  async restartSystem(username?: string) {
    const shutdownResult = await this.shutdownSystem(username);

    if (shutdownResult.status !== 200) {
      return shutdownResult;
    }

    const bootingResult = await this.bootSystem();

    if (bootingResult.status !== 200) {
      return bootingResult;
    }

    return {
      status: 200,
      message: 'System restarted successfully.',
      timestamp: new Date(),
    };
  }

  private async terminateProcesses(userId: string) {
    this.logger.log(`프로세스 종료 시작: userId=${userId}`);
    const processes = await this.processRepo.find({
      where: { owner: { id: userId } },
    });

    for (const proc of processes) {
      proc.status = 'stopped';
      await this.processRepo.save(proc);
      await this.processRepo.remove(proc);
    }
  }
}
