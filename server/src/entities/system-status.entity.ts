import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity('system_status')
export class SystemStatus {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ default: false })
  isBooted: boolean;

  @Column({ default: false })
  isFileSystemMounted: boolean;

  @Column({ default: false })
  isNetworkOnline: boolean;

  @Column({ default: false })
  isUserSessionActive: boolean;

  @Column({ type: 'int', default: 0 })
  activeProcesses: number;

  @Column({ type: 'int', default: 0 })
  activeWindows: number;

  @Column({ type: 'varchar', length: 128, default: 'init' })
  lastEvent: string;

  @Column({ type: 'json', nullable: true })
  kernelInfo?: {
    version: string;
    uptime: number;
    loadAvg?: [number, number, number];
  };

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
