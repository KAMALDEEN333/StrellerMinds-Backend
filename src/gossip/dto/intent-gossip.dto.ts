import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsArray, IsNotEmpty, ValidateNested } from 'class-validator';

export class IntentGossipDto {
  @ApiProperty({ 
    example: 'chat_message', 
    description: 'Type of intent to broadcast' 
  })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({ 
    example: { message: 'Hello world!', roomId: 'abc123' }, 
    description: 'Payload data for the intent' 
  })
  @IsNotEmpty()
  payload: any;

  @ApiProperty({ 
    example: ['base', 'stellar'], 
    description: 'Chains to broadcast the intent to' 
  })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty()
  chains: string[];
}