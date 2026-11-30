export interface ICacheProvider {
  set(key: string, value: string, ttl: number): Promise<string>;
  get(key: string): Promise<string | null>;
  del(key: string): Promise<number>;
  ttl(key: string): Promise<number>;
  sAdd(key: string, value: string): Promise<number>;
  sRem(key: string, value: string): Promise<number>;
  sMembers(key: string): Promise<string[]>;
  sIsMember(key: string, value: string): Promise<number>;
  exists(key: string): Promise<number>;
}
