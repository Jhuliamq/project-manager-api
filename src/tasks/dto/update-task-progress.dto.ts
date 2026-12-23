import { IsInt, IsNotEmpty, Max, Min } from 'class-validator';

export class UpdateTaskProgressDto {
  @IsNotEmpty({ message: 'O progresso é obrigatório.' })
  @IsInt({ message: 'O progresso deve ser um número inteiro.' })
  @Min(0, { message: 'O progresso deve ser no mínimo 0.' })
  @Max(100, { message: 'O progresso deve ser no máximo 100.' })
  progress: number;
}