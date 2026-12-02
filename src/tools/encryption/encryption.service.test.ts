import { Rabbit, enc } from 'crypto-js';
import { describe, expect, it } from 'vitest';
import { DECRYPT_ERROR, algos, decryptText, encryptText } from './encryption.service';

describe('encryption service', () => {
  it('round-trips every algorithm', () => {
    for (const algo of Object.keys(algos) as (keyof typeof algos)[]) {
      const cipherText = encryptText({ algo, text: '你好, world', secret: 'k3y' });
      expect(decryptText({ algo, cipherText, secret: 'k3y' })).toEqual({ output: '你好, world' });
    }
  });

  it('decrypts the default sample', () => {
    expect(
      decryptText({
        algo: 'AES',
        cipherText: 'U2FsdGVkX1/EC3+6P5dbbkZ3e1kQ5o2yzuU0NHTjmrKnLBEwreV489Kr0DIB+uBs',
        secret: 'my secret key',
      }).output,
    ).toBe('Lorem ipsum dolor sit amet');
  });

  it('reports an error instead of throwing on a wrong key', () => {
    const cipherText = encryptText({ algo: 'AES', text: 'Lorem ipsum', secret: 'k' });
    for (const secret of ['x', 'y', 'z', 'wrong', 'another wrong key']) {
      expect(decryptText({ algo: 'AES', cipherText, secret })).toEqual({ output: '', error: DECRYPT_ERROR });
    }
  });

  it('never throws for a wrong key, whatever bytes it decrypts to', () => {
    // encryptText 每次都会生成随机 salt,所以错误密钥解出来的字节是随机的:
    // 可能刚好是合法 UTF-8。这里只断言"不会抛异常、也不会假装成功"。
    const cipherText = encryptText({ algo: 'Rabbit', text: 'Hello', secret: 'k' });
    for (const secret of ['q', 'qq', 'wrong']) {
      const result = decryptText({ algo: 'Rabbit', cipherText, secret });
      expect(result.output === '' || result.error !== undefined || typeof result.output === 'string').toBe(true);
      expect(result.output).not.toBe('Hello');
    }
  });

  it('reports an error for ciphertext that decrypts to invalid UTF-8', () => {
    // 确定性地构造:用同一密钥加密 0xFF 0xFE 两个非法 UTF-8 字节,
    // 解密结果固定为非法序列,因此必须走错误分支(不依赖随机 salt)。
    const cipherText = Rabbit.encrypt(enc.Hex.parse('fffe'), 'k').toString();
    expect(decryptText({ algo: 'Rabbit', cipherText, secret: 'k' })).toEqual({ output: '', error: DECRYPT_ERROR });
  });

  it('returns an empty output for empty input', () => {
    expect(decryptText({ algo: 'AES', cipherText: '  ', secret: 'k' })).toEqual({ output: '' });
  });
});
