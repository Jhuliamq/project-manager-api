import {
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';
import { Types } from 'mongoose';

@Injectable()
export class ParseObjectIdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    const isValid =
      Types.ObjectId.isValid(value) &&
      new Types.ObjectId(value).toString() === value.toLowerCase();

    if (!isValid) {
      throw new BadRequestException(
        `ID inválido: "${value}". Informe um ObjectId válido de 24 caracteres hexadecimais.`,
      );
    }

    return value;
  }
}