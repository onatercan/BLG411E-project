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
      const query = { name: 'John', age: 25 };
      expect(appController.getHello(query)).toBe('Hello John 25');
    });

    it('should handle different names and ages', () => {
      const query = { name: 'Jane', age: 30 };
      expect(appController.getHello(query)).toBe('Hello Jane 30');
    });
  });
});
