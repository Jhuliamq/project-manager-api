import { IsEnum, IsNotEmpty } from 'class-validator';
import { TaskStatus } from '../enums/task-status.enum';

export class UpdateTaskStatusDto {
  @IsNotEmpty({ message: 'O status é obrigatório.' })
  @IsEnum(TaskStatus, {
    message: `Status inválido. Valores permitidos: ${Object.values(TaskStatus).join(', ')}.`,
  })
  status: TaskStatus;
}