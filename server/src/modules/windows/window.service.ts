import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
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
    // 사용자 조회 (windows 관계 포함)
    const user = await this.userRepository.findOne({
      where: { username },
      relations: ['windows', 'windows.application'],
    });

    if (!user) {
      return this.getUserNotFoundResponse(username);
    }

    // 응답 포맷 변환
    return {
      username: user.username,
      status: 200,
      type: 'window_state',
      windows: user.windows
        .sort((a, b) => a.zIndex - b.zIndex)
        .map((w) => ({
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

    // 각 윈도우 저장 (윈도우마다 프로세스 1개 생성)
    const savedWindows = await Promise.all(
      windows.map(async (windowData) => {
        // application 조회 또는 생성
        let application = await this.applicationRepository.findOne({
          where: { name: windowData.type },
        });

        if (!application) {
          application = this.applicationRepository.create({
            name: windowData.type,
            description: `${windowData.type} application`,
            isSystemApp: true,
          });
          await this.applicationRepository.save(application);
        }

        // 윈도우마다 새로운 프로세스 생성
        const process = new Process();
        process.owner = user;
        process.application = application;
        process.status = 'running';
        process.pid = Math.floor(Math.random() * 65535) + 1000;
        process.metadata = {
          applicationName: windowData.type,
          createdBy: 'window-service',
        };
        await this.processRepository.save(process);

        // 윈도우 생성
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
        window.zIndex = nextZIndex++; // 자동으로 zIndex 할당 및 증가
        window.isFocused = false;

        return await this.windowRepository.save(window);
      }),
    );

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

    // 해당 윈도우와 연결된 프로세스를 종료
    const process = await this.processRepository.findOne({
      where: {
        status: 'running',
      },
      relations: ['owner', 'application'],
    });

    if (process && process.owner.id === user.id && process.application.id === applicationId) {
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
