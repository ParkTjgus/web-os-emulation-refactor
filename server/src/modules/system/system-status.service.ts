import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SystemStatus } from '@entities/system-status.entity';

@Injectable()
export class SystemStatusService {
  constructor(
    @InjectRepository(SystemStatus)
    private readonly repo: Repository<SystemStatus>,
  ) {}

  /**
   * SystemStatus 조회 (단일 레코드)
   * 시스템 상태를 조회합니다. SystemStatus는 싱글톤 레코드이므로 항상 단일 레코드를 반환합니다.
   *
   * @returns {Promise<SystemStatus | null>} SystemStatus 엔티티 또는 null (레코드가 없는 경우)
   */
  async getStatus(): Promise<SystemStatus | null> {
    return this.repo.findOne({ where: {} });
  }

  /**
   * SystemStatus 초기화 (없으면 생성, 있으면 반환)
   * 시스템 상태 레코드가 없으면 초기값으로 생성하고, 있으면 기존 레코드를 반환합니다.
   * 서버 시작 시 호출하여 시스템 상태를 초기화합니다.
   *
   * @returns {Promise<SystemStatus>} 초기화된 SystemStatus 엔티티
   */
  async initializeSystemStatus(): Promise<SystemStatus> {
    const existing = await this.repo.findOne({ where: {} });

    if (!existing) {
      return this.repo.save({
        isBooted: false,
        isFileSystemMounted: false,
        isNetworkOnline: false,
        isUserSessionActive: false,
        activeProcesses: 0,
        activeWindows: 0,
        lastEvent: 'init',
      });
    }

    return existing;
  }

  /**
   * 부분 업데이트
   * SystemStatus의 일부 필드만 업데이트합니다. 초기화되지 않은 경우 에러를 발생시킵니다.
   *
   * @param {Partial<SystemStatus>} update - 업데이트할 필드들
   * @returns {Promise<SystemStatus>} 업데이트된 SystemStatus 엔티티
   * @throws {Error} SystemStatus가 초기화되지 않은 경우
   */
  async updatePartial(update: Partial<SystemStatus>): Promise<SystemStatus> {
    const status = await this.getStatus();

    if (!status) {
      throw new Error('SystemStatus가 초기화되지 않았습니다.');
    }

    await this.repo.update(status.id, update);

    const updated = await this.getStatus();

    if (!updated) {
      throw new Error('SystemStatus가 업데이트되지 않았습니다.');
    }

    return updated;
  }

  /**
   * 부팅 상태 설정
   * 시스템 부팅 상태를 true로 설정하고 커널 정보를 초기화합니다.
   *
   * @returns {Promise<SystemStatus>} 업데이트된 SystemStatus 엔티티
   */
  async setBooted(): Promise<SystemStatus> {
    return this.updatePartial({
      isBooted: true,
      lastEvent: 'booted',
      kernelInfo: {
        version: '0.1.0',
        uptime: 0,
        loadAvg: [0.0, 0.0, 0.0],
      },
    });
  }

  /**
   * 파일시스템 마운트 상태 설정
   * 파일시스템 마운트 상태를 true로 설정합니다.
   *
   * @returns {Promise<SystemStatus>} 업데이트된 SystemStatus 엔티티
   */
  async setMounted(): Promise<SystemStatus> {
    return this.updatePartial({
      isFileSystemMounted: true,
      lastEvent: 'mount',
    });
  }

  /**
   * 네트워크 온라인 상태 설정
   * 네트워크 온라인 상태를 true로 설정합니다.
   *
   * @returns {Promise<SystemStatus>} 업데이트된 SystemStatus 엔티티
   */
  async setNetworkOnline(): Promise<SystemStatus> {
    return this.updatePartial({
      isNetworkOnline: true,
      lastEvent: 'network-online',
    });
  }

  /**
   * 사용자 세션 활성 상태 설정
   * 사용자 세션 활성 상태를 설정합니다. true면 로그인, false면 로그아웃 상태로 설정됩니다.
   *
   * @param {boolean} active - 세션 활성 상태 (true: 로그인, false: 로그아웃)
   * @returns {Promise<SystemStatus>} 업데이트된 SystemStatus 엔티티
   */
  async setUserSessionActive(active: boolean): Promise<SystemStatus> {
    return this.updatePartial({
      isUserSessionActive: active,
      lastEvent: active ? 'user-login' : 'user-logout',
    });
  }
}
