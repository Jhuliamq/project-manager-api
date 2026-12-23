import { ArrayMinSize, ArrayUnique, IsArray, IsMongoId } from 'class-validator';

export class AddParticipantsDto {
  @IsArray({ message: 'participantIds deve ser um array.' })
  @ArrayMinSize(1, { message: 'Informe pelo menos um participante.' })
  @ArrayUnique({ message: 'Não envie IDs de participantes duplicados.' })
  @IsMongoId({
    each: true,
    message: 'Cada ID de participante deve ser um ObjectId válido.',
  })
  participantIds: string[];
}