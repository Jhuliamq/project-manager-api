import {
  ArrayUnique,
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { TaskPriority } from '../enums/task-priority.enum';
import { TaskStatus } from '../enums/task-status.enum';

export class CreateTaskDto {
  @IsString({ message: 'O título deve ser uma string.' })
  @IsNotEmpty({ message: 'O título é obrigatório.' })
  @MinLength(2, { message: 'O título deve ter pelo menos 2 caracteres.' })
  @MaxLength(120, { message: 'O título deve ter no máximo 120 caracteres.' })
  title: string;

  @IsString({ message: 'A descrição deve ser uma string.' })
  @IsNotEmpty({ message: 'A descrição é obrigatória.' })
  @MaxLength(1000, {
    message: 'A descrição deve ter no máximo 1000 caracteres.',
  })
  description: string;

  @IsOptional()
  @IsEnum(TaskStatus, {
    message: `Status inválido. Valores permitidos: ${Object.values(TaskStatus).join(', ')}.`,
  })
  status?: TaskStatus;

  @IsOptional()
  @IsEnum(TaskPriority, {
    message: `Prioridade inválida. Valores permitidos: ${Object.values(TaskPriority).join(', ')}.`,
  })
  priority?: TaskPriority;

  @IsOptional()
  @IsInt({ message: 'O progresso deve ser um número inteiro.' })
  @Min(0, { message: 'O progresso não pode ser menor que 0.' })
  @Max(100, { message: 'O progresso não pode ser maior que 100.' })
  progress?: number;

  @IsNotEmpty({
    message: 'O usuário responsável pela criação (createdBy) é obrigatório.',
  })
  @IsMongoId({ message: 'createdBy deve ser um ObjectId válido.' })
  createdBy: string;

  @IsOptional()
  @IsArray({ message: 'participants deve ser um array de ObjectIds.' })
  @ArrayUnique({ message: 'participants não deve conter IDs duplicados.' })
  @IsMongoId({
    each: true,
    message: 'Cada participante deve ser um ObjectId válido.',
  })
  participants?: string[];

  @IsNotEmpty({ message: 'A data de início (startDate) é obrigatória.' })
  @IsDateString(
    {},
    {
      message:
        'startDate deve estar em formato ISO 8601 (ex: 2026-12-22T09:00:00.000Z).',
    },
  )
  startDate: string;

  @IsNotEmpty({ message: 'A data de término (endDate) é obrigatória.' })
  @IsDateString(
    {},
    {
      message:
        'endDate deve estar em formato ISO 8601 (ex: 2026-12-29T18:00:00.000Z).',
    },
  )
  endDate: string;
}
