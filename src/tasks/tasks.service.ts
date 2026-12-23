import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UsersService } from '../users/users.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskPriority } from './enums/task-priority.enum';
import { TaskStatus } from './enums/task-status.enum';
import { Task, TaskDocument } from './schemas/task.schema';

const USER_PUBLIC_FIELDS = 'name email photoUrl role';

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name) private readonly taskModel: Model<TaskDocument>,
    private readonly usersService: UsersService,
  ) {}

  async create(createTaskDto: CreateTaskDto): Promise<TaskDocument> {
    const startDate = new Date(createTaskDto.startDate);
    const endDate = new Date(createTaskDto.endDate);
    this.validateDateRange(startDate, endDate);

    await this.usersService.ensureUserExists(
      createTaskDto.createdBy,
      'Usuário criador (createdBy)',
    );

    const participantIds = createTaskDto.participants ?? [];
    await this.usersService.ensureUsersExist(participantIds);

    const task = new this.taskModel({
      title: createTaskDto.title,
      description: createTaskDto.description,
      status: createTaskDto.status ?? TaskStatus.TODO,
      priority: createTaskDto.priority ?? TaskPriority.MID,
      progress: createTaskDto.progress ?? 0,
      createdBy: new Types.ObjectId(createTaskDto.createdBy),
      participants: participantIds.map((id) => new Types.ObjectId(id)),
      startDate,
      endDate,
    });

    const saved = await task.save();
    return this.findOne(saved._id.toString());
  }

  async findAll(): Promise<TaskDocument[]> {
    return this.taskModel
      .find()
      .populate('createdBy', USER_PUBLIC_FIELDS)
      .populate('participants', USER_PUBLIC_FIELDS)
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<TaskDocument> {
    const task = await this.taskModel
      .findById(id)
      .populate('createdBy', USER_PUBLIC_FIELDS)
      .populate('participants', USER_PUBLIC_FIELDS)
      .exec();

    if (!task) {
      throw new NotFoundException(`Tarefa com ID "${id}" não encontrada.`);
    }

    return task;
  }

  async update(
    id: string,
    updateTaskDto: UpdateTaskDto,
  ): Promise<TaskDocument> {
    const existingTask = await this.taskModel.findById(id).exec();

    if (!existingTask) {
      throw new NotFoundException(`Tarefa com ID "${id}" não encontrada.`);
    }

    const effectiveStartDate = updateTaskDto.startDate
      ? new Date(updateTaskDto.startDate)
      : existingTask.startDate;
    const effectiveEndDate = updateTaskDto.endDate
      ? new Date(updateTaskDto.endDate)
      : existingTask.endDate;

    this.validateDateRange(effectiveStartDate, effectiveEndDate);

    const updateData: Record<string, unknown> = { ...updateTaskDto };

    if (updateTaskDto.startDate) {
      updateData.startDate = effectiveStartDate;
    }

    if (updateTaskDto.endDate) {
      updateData.endDate = effectiveEndDate;
    }

    if (updateTaskDto.participants !== undefined) {
      await this.usersService.ensureUsersExist(updateTaskDto.participants);
      updateData.participants = updateTaskDto.participants.map(
        (participantId) => new Types.ObjectId(participantId),
      );
    }

    const updatedTask = await this.taskModel
      .findByIdAndUpdate(id, updateData, {
        returnDocument: 'after',
        runValidators: true,
      })
      .populate('createdBy', USER_PUBLIC_FIELDS)
      .populate('participants', USER_PUBLIC_FIELDS)
      .exec();

    if (!updatedTask) {
      throw new NotFoundException(`Tarefa com ID "${id}" não encontrada.`);
    }

    return updatedTask;
  }

  async remove(id: string): Promise<{ message: string; id: string }> {
    const deletedTask = await this.taskModel.findByIdAndDelete(id).exec();

    if (!deletedTask) {
      throw new NotFoundException(`Tarefa com ID "${id}" não encontrada.`);
    }

    return {
      message: 'Tarefa removida com sucesso.',
      id,
    };
  }

  async updateStatus(id: string, status: TaskStatus): Promise<TaskDocument> {
    const updatedTask = await this.taskModel
      .findByIdAndUpdate(
        id,
        { status },
        { returnDocument: 'after', runValidators: true },
      )
      .populate('createdBy', USER_PUBLIC_FIELDS)
      .populate('participants', USER_PUBLIC_FIELDS)
      .exec();

    if (!updatedTask) {
      throw new NotFoundException(`Tarefa com ID "${id}" não encontrada.`);
    }

    return updatedTask;
  }

  async updateProgress(id: string, progress: number): Promise<TaskDocument> {
    const updatedTask = await this.taskModel
      .findByIdAndUpdate(
        id,
        { progress },
        { returnDocument: 'after', runValidators: true },
      )
      .populate('createdBy', USER_PUBLIC_FIELDS)
      .populate('participants', USER_PUBLIC_FIELDS)
      .exec();

    if (!updatedTask) {
      throw new NotFoundException(`Tarefa com ID "${id}" não encontrada.`);
    }

    return updatedTask;
  }

  async addParticipants(
    id: string,
    participantIds: string[],
  ): Promise<TaskDocument> {
    await this.usersService.ensureUsersExist(participantIds);

    const objectIds = participantIds.map(
      (participantId) => new Types.ObjectId(participantId),
    );

    const updatedTask = await this.taskModel
      .findByIdAndUpdate(
        id,
        { $addToSet: { participants: { $each: objectIds } } },
        { returnDocument: 'after', runValidators: true },
      )
      .populate('createdBy', USER_PUBLIC_FIELDS)
      .populate('participants', USER_PUBLIC_FIELDS)
      .exec();

    if (!updatedTask) {
      throw new NotFoundException(`Tarefa com ID "${id}" não encontrada.`);
    }

    return updatedTask;
  }

  private validateDateRange(startDate: Date, endDate: Date): void {
    if (endDate < startDate) {
      throw new BadRequestException(
        'A data de término (endDate) não pode ser anterior à data de início (startDate).',
      );
    }
  }
}