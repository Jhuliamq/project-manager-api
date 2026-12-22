import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<UserDocument> {
    try {
      const createdUser = new this.userModel({
        name: createUserDto.name,
        email: createUserDto.email.toLowerCase().trim(),
        photoUrl: createUserDto.photoUrl ?? null,
        role: createUserDto.role ?? null,
      });

      return await createdUser.save();
    } catch (error: unknown) {
      if (this.isDuplicateKeyError(error)) {
        throw new ConflictException(
          'Já existe um usuário cadastrado com este e-mail.',
        );
      }
      throw error;
    }
  }

  async findAll(): Promise<UserDocument[]> {
    return this.userModel.find().sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<UserDocument> {
    const user = await this.userModel.findById(id).exec();

    if (!user) {
      throw new NotFoundException(`Usuário com ID "${id}" não encontrado.`);
    }

    return user;
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
  ): Promise<UserDocument> {
    const payload: UpdateUserDto = { ...updateUserDto };

    if (payload.email) {
      payload.email = payload.email.toLowerCase().trim();
    }

    try {
      const updatedUser = await this.userModel
        .findByIdAndUpdate(id, payload, {
          returnDocument: 'after',
          runValidators: true,
        })
        .exec();

      if (!updatedUser) {
        throw new NotFoundException(`Usuário com ID "${id}" não encontrado.`);
      }

      return updatedUser;
    } catch (error: unknown) {
      if (this.isDuplicateKeyError(error)) {
        throw new ConflictException(
          'Já existe outro usuário cadastrado com este e-mail.',
        );
      }
      throw error;
    }
  }

  async ensureUserExists(id: string, label = 'Usuário'): Promise<void> {
    const exists = await this.userModel.exists({ _id: id }).exec();

    if (!exists) {
      throw new NotFoundException(`${label} com ID "${id}" não encontrado.`);
    }
  }

  async ensureUsersExist(ids: string[]): Promise<void> {
    const uniqueIds = [...new Set(ids)];

    if (uniqueIds.length === 0) {
      return;
    }

    const objectIds = uniqueIds.map((id) => new Types.ObjectId(id));
    const foundUsers = await this.userModel
      .find({ _id: { $in: objectIds } })
      .select('_id')
      .lean()
      .exec();

    const foundSet = new Set(foundUsers.map((user) => user._id.toString()));
    const missingIds = uniqueIds.filter((id) => !foundSet.has(id));

    if (missingIds.length > 0) {
      throw new NotFoundException(
        `Os seguintes participantes não foram encontrados: ${missingIds.join(', ')}.`,
      );
    }
  }

  private isDuplicateKeyError(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code?: number }).code === 11000
    );
  }
}