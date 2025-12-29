import { Injectable, UnauthorizedException } from '@nestjs/common';
import { config } from 'dotenv';
import * as crypto from 'node:crypto';

config();

@Injectable()
export class CryptoService {
  private readonly cryptoKey: string;

  constructor() {
    this.cryptoKey = process.env.CRYPTO_KEY;
  }

  generateIV(): string {
    return crypto.randomBytes(12).toString('hex');
  }

  private checkKeyExists(): boolean {
    if (!this.cryptoKey) {
      throw new Error('CRYPTO_KEY is not defined');
    }
    return true;
  }

  encrypt(data: string): string {
    this.checkKeyExists();
    const iv = this.generateIV();

    const cipher = crypto.createCipheriv('aes-256-gcm', this.cryptoKey, iv);

    let encrypted = cipher.update(data, 'utf8', 'hex');

    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag().toString('hex');

    return `${iv}:${encrypted}:${authTag}`;
  }

  decrypt(data: string): string {
    this.checkKeyExists();
    const [iv, encrypted, authTag] = data.split(':');

    const decipher = crypto.createDecipheriv('aes-256-gcm', this.cryptoKey, iv);

    decipher.setAuthTag(Buffer.from(authTag, 'hex'));

    let decrypted = decipher.update(encrypted, 'hex', 'utf8');

    try {
      decrypted += decipher.final('utf8');
    } catch (error) {
      throw new UnauthorizedException(
        'Authentication of encrypted data failed',
      );
    }

    return decrypted;
  }

  generateDecryptionToken(): string {
    this.checkKeyExists();
    const token = crypto
      .createHmac('sha256', this.cryptoKey)
      .update(this.cryptoKey)
      .digest('hex');
    return token;
  }

  decryptWithToken(data: string, token: string): string {
    this.checkKeyExists();
    const [iv, encrypted, authTag] = data.split(':');
    const decipher = crypto.createDecipheriv('aes-256-gcm', token, iv);
    decipher.setAuthTag(Buffer.from(authTag, 'hex'));
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    try {
      decrypted += decipher.final('utf8');
    } catch (error) {
      throw new Error('Authentication failed');
    }
    return decrypted;
  }
}
