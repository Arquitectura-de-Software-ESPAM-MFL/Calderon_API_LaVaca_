import { UsersRepository } from '../repositories/users.repository.js';
import { AuthService } from './auth.service.js';
import { UsersService } from './users.service.js';
 const registerDto = {
  name: 'Ada',
  lastName: 'Lovelace',
  identificationNumber: '123',
  email: 'ada@test.com',
  password: 'password123',
};
 describe('AuthService', () => {
  let repository: UsersRepository;
  let service: AuthService;
  let usersService: UsersService;
  beforeEach(() => {
    repository = new UsersRepository();
    service = new AuthService(repository);
    usersService = new UsersService(repository);
    service.register(registerDto);
  });
  it('never returns the password', () => {
    const results = [
      service.login(registerDto),
      usersService.getUserByEmail(registerDto.email),
      ...usersService.getAllUsers(),
    ];
    for (const user of results) {
      expect(user).toMatchObject({ email: registerDto.email });
      expect(user).not.toHaveProperty('password');
    }
  });
  it('replaces the password on reset', () => {
    service.resetPassword(registerDto.email);
    expect(() => service.login(registerDto)).toThrow();
  });
});