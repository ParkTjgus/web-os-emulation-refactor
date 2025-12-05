import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Window as WindowEntity } from '../../entities/window.entity'; // 별칭 사용
import { User } from '../../entities/user.entity';
import { Application } from '../../entities/application.entity';
import { Process } from '../../entities/process.entity';
import { CreateWindowsDto, UpdateWindowDto } from './dto/window.dto';

@Injectable()
export class WindowService {
  constructor(
    @InjectRepository(WindowEntity) // 별칭 사용
    private readonly windowRepository: Repository<WindowEntity>, // 별칭 사용
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Application)
    private readonly applicationRepository: Repository<Application>,
    @InjectRepository(Process)
    private readonly processRepository: Repository<Process>,
  ) {}

  // user 조회 함수 분리
  private async findUserByUsername(username: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { username },
    });
  }

  // user 조회 실패 응답 함수 분리
  private getUserNotFoundResponse(username: string) {
    return {
      status: 404,
      message: `User with username '${username}' not found`,
      timeStamp: new Date().toISOString(),
    };
  }

  async getWindowsByUsername(username: string) {
    // === 성능 최적화: DB에서 정렬 ===
    // QueryBuilder를 사용하여 DB에서 정렬된 결과를 가져옴
    const user = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.windows', 'window')
      .leftJoinAndSelect('window.application', 'application')
      .where('user.username = :username', { username })
      .orderBy('window.zIndex', 'ASC')
      .getOne();

    if (!user) {
      return this.getUserNotFoundResponse(username);
    }

    // 응답 포맷 변환
    return {
      username: user.username,
      status: 200,
      type: 'window_state',
      windows: user.windows.map((w) => ({
        id: w.id,
        type: w.application?.name || 'unknown',
        position: {
          x: w.geometry.x,
          y: w.geometry.y,
        },
        size: {
          width: w.geometry.width,
          height: w.geometry.height,
        },
        zIndex: w.zIndex,
        isMinimized: false,
        isMaximized: false,
        isFocused: w.isFocused,
        ...(w.title && { content: w.title }),
      })),
    };
  }

  async createWindows(createWindowsDto: CreateWindowsDto) {
    const { username, windows } = createWindowsDto;

    // 사용자 조회
    const user = await this.findUserByUsername(username);

    if (!user) {
      return this.getUserNotFoundResponse(username);
    }

    // 현재 사용자의 가장 높은 zIndex 찾기
    const existingWindows = await this.windowRepository.find({
      where: { owner: { id: user.id } },
      order: { zIndex: 'DESC' },
      take: 1,
    });

    // 다음 zIndex 계산 (기존 윈도우가 없으면 1부터 시작)
    let nextZIndex = existingWindows.length > 0 ? existingWindows[0].zIndex + 1 : 1;

    // === N+1 쿼리 해결: 일괄 처리 ===
    // 1. 모든 type을 수집하여 한 번에 조회 (IN 쿼리)
    const types = [...new Set(windows.map((w) => w.type))];
    const existingApps = await this.applicationRepository.find({
      where: { name: In(types) },
    });

    // 2. 없는 애플리케이션만 생성
    const existingAppNames = new Set(existingApps.map((app) => app.name));
    const newApps = types
      .filter((type) => !existingAppNames.has(type))
      .map((type) =>
        this.applicationRepository.create({
          name: type,
          description: `${type} application`,
          isSystemApp: true,
        }),
      );

    // 새 애플리케이션 일괄 저장
    let savedNewApps: Application[] = [];

    if (newApps.length > 0) {
      savedNewApps = await this.applicationRepository.save(newApps);
    }

    // 3. 모든 애플리케이션을 Map으로 구성
    const appMap = new Map<string, Application>();
    [...existingApps, ...savedNewApps].forEach((app) => {
      appMap.set(app.name, app);
    });

    // 4. Process와 Window 객체를 배열로 수집
    const processes: Process[] = [];
    const windowsToCreate: WindowEntity[] = [];

    for (const windowData of windows) {
      const application = appMap.get(windowData.type);

      if (!application) {
        continue;
      }

      // 프로세스 생성 (저장 안함, 수집만)
      const process = new Process();
      process.owner = user;
      process.application = application;
      process.status = 'running';
      process.pid = Math.floor(Math.random() * 65535) + 1000;
      process.metadata = {
        applicationName: windowData.type,
        createdBy: 'window-service',
      };
      processes.push(process);

      // 윈도우 생성 (저장 안함, 수집만)
      const window = new WindowEntity();
      window.owner = user;
      window.application = application;
      window.title = windowData.content || windowData.type;
      window.geometry = {
        x: windowData.position.x,
        y: windowData.position.y,
        width: windowData.size.width,
        height: windowData.size.height,
      };
      window.zIndex = nextZIndex++;
      window.isFocused = false;
      windowsToCreate.push(window);
    }

    // 5. 일괄 저장
    await this.processRepository.save(processes);
    const savedWindows = await this.windowRepository.save(windowsToCreate);

    return {
      username: user.username,
      status: 200,
      type: 'window_created',
      message: 'Window 저장 성공',
      timeStamp: new Date().toISOString(),
      userId: user.id,
      window: savedWindows.map((w) => ({
        id: w.id,
        title: w.title,
        type: w.application.name,
        position: {
          x: w.geometry.x,
          y: w.geometry.y,
        },
        size: {
          width: w.geometry.width,
          height: w.geometry.height,
        },
        zIndex: w.zIndex,
        isFocused: w.isFocused,
      })),
      openedWindowId:
        savedWindows.length > 0
          ? savedWindows.reduce((prev, current) => (current.zIndex > prev.zIndex ? current : prev)).id
          : null,
    };
  }
  async updateWindow(updateWindowDto: UpdateWindowDto) {
    const { username, windowId, position, size, zIndex, isMinimized, isMaximized } = updateWindowDto;

    // 사용자 조회
    const user = await this.findUserByUsername(username);

    if (!user) {
      return this.getUserNotFoundResponse(username);
    }

    // 윈도우 조회
    const window = await this.windowRepository.findOne({
      where: { id: windowId },
      relations: ['owner', 'application'],
    });

    if (!window || window.owner.id !== user.id) {
      return {
        status: 404,
        message: `Window with id ${windowId} not found for user ${username}`,
        timeStamp: new Date().toISOString(),
      };
    }

    // geometry 업데이트
    if (position || size) {
      window.geometry = {
        x: position?.x ?? window.geometry.x,
        y: position?.y ?? window.geometry.y,
        width: size?.width ?? window.geometry.width,
        height: size?.height ?? window.geometry.height,
      };
    }

    // zIndex 업데이트
    if (zIndex !== undefined) {
      window.zIndex = zIndex;
    }

    // 저장
    const updatedWindow = await this.windowRepository.save(window);

    return {
      username: user.username,
      status: 200,
      type: 'window_updated',
      message: 'Window 업데이트 성공',
      timeStamp: new Date().toISOString(),
      window: {
        id: updatedWindow.id,
        type: updatedWindow.application?.name || 'unknown',
        position: {
          x: updatedWindow.geometry.x,
          y: updatedWindow.geometry.y,
        },
        size: {
          width: updatedWindow.geometry.width,
          height: updatedWindow.geometry.height,
        },
        zIndex: updatedWindow.zIndex,
        isMinimized: isMinimized ?? false,
        isMaximized: isMaximized ?? false,
        isFocused: updatedWindow.isFocused,
        title: updatedWindow.title,
      },
      updatedWindowId: updatedWindow.id,
    };
  }

  async deleteWindow(windowId: string, username: string) {
    // 사용자 조회
    const user = await this.findUserByUsername(username);

    if (!user) {
      return this.getUserNotFoundResponse(username);
    }

    // 윈도우 조회
    const window = await this.windowRepository.findOne({
      where: { id: windowId },
      relations: ['owner', 'application'],
    });

    if (!window || window.owner.id !== user.id) {
      return {
        status: 404,
        message: `Window with id ${windowId} not found for user ${username}`,
        timeStamp: new Date().toISOString(),
      };
    }

    const applicationId = window.application.id;

    // 윈도우 삭제
    await this.windowRepository.remove(window);

    // === 성능 최적화: WHERE 조건 구체화로 인덱스 활용 ===
    const process = await this.processRepository.findOne({
      where: {
        owner: { id: user.id },
        application: { id: applicationId },
        status: 'running',
      },
      relations: ['owner', 'application'],
    });

    if (process) {
      process.status = 'stopped';
      await this.processRepository.save(process);
    }

    return {
      username: user.username,
      status: 200,
      type: 'window_deleted',
      message: 'Window 제거 성공',
      timeStamp: new Date().toISOString(),
      userId: user.id,
      deletedWindowId: windowId,
    };
  }
}
