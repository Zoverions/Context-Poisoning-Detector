import { describe, expect, it } from 'vitest';
import { GoogleGenAI, Type } from '@google/genai';

describe('provider SDK server contract', () => {
  it('retains the structured-output surface without making a provider call', () => {
    const client = new GoogleGenAI({ apiKey: 'synthetic-not-sent' });

    expect(typeof client.models.generateContent).toBe('function');
    expect(Type.OBJECT).toBeDefined();
    expect(Type.BOOLEAN).toBeDefined();
    expect(Type.STRING).toBeDefined();
    expect(Type.ARRAY).toBeDefined();
  });
});
