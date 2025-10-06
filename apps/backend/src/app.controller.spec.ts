import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return greeting with name and age', () => {
      const body = { name: 'John', age: 25 };
      expect(appController.hello(body)).toBe('Hello John 25');
    });

    it('should handle different names and ages', () => {
      const body = { name: 'Jane', age: 30 };
      expect(appController.hello(body)).toBe('Hello Jane 30');
    });
  });
});
