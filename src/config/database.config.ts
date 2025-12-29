import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';

dotenv.config({
  path: ['test'].includes(process.env.NODE_ENV) ? '.env.test' : '.env',
});

const postgreSQLConfig: TypeOrmModuleOptions | PostgresConnectionOptions = {
  type: 'postgres',
  host: process.env.POSTGRES_HOST,
  port: +process.env.POSTGRES_PORT,
  username: process.env.POSTGRES_USERNAME,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DATABASE,
  autoLoadEntities: true,
  entities: ['./dist/**/*.entity{.ts,.js}'],
  synchronize: ['test'].includes(process.env.NODE_ENV),
  extra: {
    connectionLimit: process.env.POSTGRES_CONNECTION_LIMIT,
  },
  migrations: [__dirname + '/../shared/migrations/*{.ts,.js}'],
};

export const TypeOrmPostgreSQLTestingModule = (entities: any[]) => [
  TypeOrmModule.forRoot({
    ...postgreSQLConfig,
    entities: [...entities],
  }),

  TypeOrmModule.forFeature([...entities]),
];

const dataSource = new DataSource(
  postgreSQLConfig as PostgresConnectionOptions,
);

export { dataSource, postgreSQLConfig };
