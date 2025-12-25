import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Raffle,
  RaffleType,
  RaffleStatus,
  UserLevel,
} from '../entities/raffle.entity';
import { CreateRaffleDto, UpdateRaffleDto } from './raffles.dto';

@Injectable()
export class RafflesService {
  constructor(
    @InjectRepository(Raffle)
    private raffleRepository: Repository<Raffle>,
  ) {}

  async findAll(): Promise<Raffle[]> {
    return this.raffleRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Raffle | null> {
    return this.raffleRepository.findOne({ where: { id } });
  }

  async create(createRaffleDto: CreateRaffleDto): Promise<Raffle> {
    const raffle = this.raffleRepository.create({
      type: createRaffleDto.type as RaffleType,
      name: createRaffleDto.name,
      description: createRaffleDto.description,
      imageUrl: createRaffleDto.imageUrl,
      entryPrice: createRaffleDto.entryPrice,
      xpReward: createRaffleDto.xpReward,
      requiredLevel: createRaffleDto.requiredLevel as UserLevel,
      releaseDate: createRaffleDto.releaseDate
        ? new Date(createRaffleDto.releaseDate)
        : null,
      eventDate: createRaffleDto.eventDate
        ? new Date(createRaffleDto.eventDate)
        : null,
      location: createRaffleDto.location ?? null,
      capacity: createRaffleDto.capacity ?? null,
      status: createRaffleDto.status
        ? (createRaffleDto.status as RaffleStatus)
        : RaffleStatus.ACTIVE,
    });
    return this.raffleRepository.save(raffle);
  }

  async update(id: string, updateRaffleDto: UpdateRaffleDto): Promise<Raffle> {
    const raffle = await this.findOne(id);
    if (!raffle) {
      throw new NotFoundException('Raffle not found');
    }

    if (updateRaffleDto.type !== undefined) {
      raffle.type = updateRaffleDto.type as RaffleType;
    }
    if (updateRaffleDto.name !== undefined) {
      raffle.name = updateRaffleDto.name;
    }
    if (updateRaffleDto.description !== undefined) {
      raffle.description = updateRaffleDto.description;
    }
    if (updateRaffleDto.imageUrl !== undefined) {
      raffle.imageUrl = updateRaffleDto.imageUrl;
    }
    if (updateRaffleDto.entryPrice !== undefined) {
      raffle.entryPrice = updateRaffleDto.entryPrice;
    }
    if (updateRaffleDto.xpReward !== undefined) {
      raffle.xpReward = updateRaffleDto.xpReward;
    }
    if (updateRaffleDto.requiredLevel !== undefined) {
      raffle.requiredLevel = updateRaffleDto.requiredLevel as UserLevel;
    }
    if (updateRaffleDto.releaseDate !== undefined) {
      raffle.releaseDate = updateRaffleDto.releaseDate
        ? new Date(updateRaffleDto.releaseDate)
        : null;
    }
    if (updateRaffleDto.eventDate !== undefined) {
      raffle.eventDate = updateRaffleDto.eventDate
        ? new Date(updateRaffleDto.eventDate)
        : null;
    }
    if (updateRaffleDto.location !== undefined) {
      raffle.location = updateRaffleDto.location ?? null;
    }
    if (updateRaffleDto.capacity !== undefined) {
      raffle.capacity = updateRaffleDto.capacity ?? null;
    }
    if (updateRaffleDto.status !== undefined) {
      raffle.status = updateRaffleDto.status as RaffleStatus;
    }

    return this.raffleRepository.save(raffle);
  }

  async delete(id: string): Promise<void> {
    const raffle = await this.findOne(id);
    if (!raffle) {
      throw new NotFoundException('Raffle not found');
    }
    await this.raffleRepository.remove(raffle);
  }
}
