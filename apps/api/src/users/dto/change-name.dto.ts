import { IsString, MinLength, MaxLength } from 'class-validator';
import { changeNameDto } from '@repo/types';
export class ChangeNameDto implements changeNameDto {
  @IsString()
  @MinLength(1, { message: 'Name must be at least 1 character long' })
  @MaxLength(100, { message: 'Name must be at most 100 characters long' })
  newName!: string;
}
