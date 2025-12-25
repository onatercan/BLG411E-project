import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RafflesService } from './raffles.service';
import { CreateRaffleDto, UpdateRaffleDto } from './raffles.dto';
import { RolesGuard, Roles } from '../auth/roles.guard';
import { UserRole } from '../entities/user.entity';

@ApiTags('raffles')
@Controller('raffles')
export class RafflesController {
  constructor(private readonly rafflesService: RafflesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all raffles' })
  @ApiResponse({ status: 200, description: 'List of raffles' })
  async findAll() {
    const raffles = await this.rafflesService.findAll();
    return { raffles };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get raffle by ID' })
  @ApiResponse({ status: 200, description: 'Raffle details' })
  @ApiResponse({ status: 404, description: 'Raffle not found' })
  async findOne(@Param('id') id: string) {
    const raffle = await this.rafflesService.findOne(id);
    if (!raffle) {
      throw new NotFoundException('Raffle not found');
    }
    return { raffle };
  }
}

@ApiTags('admin-raffles')
@Controller('admin/raffles')
@UseGuards(RolesGuard)
export class AdminRafflesController {
  constructor(private readonly rafflesService: RafflesService) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all raffles (Admin/Staff only)' })
  @ApiResponse({ status: 200, description: 'List of raffles' })
  async findAll() {
    const raffles = await this.rafflesService.findAll();
    return { raffles };
  }

  @Post()
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new raffle (Admin/Staff only)' })
  @ApiResponse({ status: 201, description: 'Raffle created' })
  async create(@Body() createRaffleDto: CreateRaffleDto) {
    const raffle = await this.rafflesService.create(createRaffleDto);
    return { raffle };
  }

  @Put(':id')
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a raffle (Admin/Staff only)' })
  @ApiResponse({ status: 200, description: 'Raffle updated' })
  @ApiResponse({ status: 404, description: 'Raffle not found' })
  async update(
    @Param('id') id: string,
    @Body() updateRaffleDto: UpdateRaffleDto,
  ) {
    const raffle = await this.rafflesService.update(id, updateRaffleDto);
    return { raffle };
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a raffle (Admin/Staff only)' })
  @ApiResponse({ status: 200, description: 'Raffle deleted' })
  @ApiResponse({ status: 404, description: 'Raffle not found' })
  async remove(@Param('id') id: string) {
    await this.rafflesService.delete(id);
    return { message: 'Raffle deleted successfully' };
  }
}

