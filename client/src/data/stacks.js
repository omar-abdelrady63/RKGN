export const STACK_CATALOG = [
  {
    language: 'javascript',
    languageLabel: 'JavaScript',
    framework: 'express',
    frameworkLabel: 'Express',
    runtime: 'Node.js 22 / Express 5',
    orm: 'Mongoose / Sequelize',
    ext: '.js',
    summary: 'Express 5 HTTP server with async error handling, Helmet, modular controllers, and graceful shutdown.',
    sampleFile: 'src/models/Order.js',
    tree: [
      'src/',
      '  config/database.js',
      '  controllers/orderController.js',
      '  models/Order.js',
      '  routes/orderRoutes.js',
      '  app.js',
      '  server.js',
      '.env.example',
      'package.json',
    ],
    snippet: `const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    reference: { type: String, required: true, unique: true },
    totalCents: { type: Number, required: true, default: 0 },
    fulfilled: { type: Boolean, default: false },
    placedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);`,
  },
  {
    language: 'typescript',
    languageLabel: 'TypeScript',
    framework: 'nest',
    frameworkLabel: 'NestJS',
    runtime: 'NestJS 11 / TS 5.8',
    orm: 'TypeORM / Mongoose',
    ext: '.ts',
    summary: 'Modular dependency injection, ConfigModule, global ValidationPipe with class-validator DTOs, and strict typing.',
    sampleFile: 'src/modules/order/order.controller.ts',
    tree: [
      'src/',
      '  modules/order/',
      '    dto/create-order.dto.ts',
      '    entities/order.entity.ts',
      '    order.controller.ts',
      '    order.module.ts',
      '    order.service.ts',
      '  app.module.ts',
      '  main.ts',
      'nest-cli.json',
      'tsconfig.json',
    ],
    snippet: `import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  create(@Body() createOrderDto: CreateOrderDto) {
    return this.orderService.create(createOrderDto);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.findOne(id);
  }
}`,
  },
  {
    language: 'python',
    languageLabel: 'Python',
    framework: 'django',
    frameworkLabel: 'Django',
    runtime: 'Python 3.12 / Django 5.2',
    orm: 'Django ORM + DRF',
    ext: '.py',
    summary: 'Django 5.2 LTS with psycopg 3, official MongoDB backend support, admin registration, and optional DRF.',
    sampleFile: 'core/models.py',
    tree: [
      'project/',
      '  settings.py',
      '  urls.py',
      'core/',
      '  admin.py',
      '  models.py',
      '  serializers.py',
      '  urls.py',
      '  views.py',
      'manage.py',
      'requirements.txt',
    ],
    snippet: `from django.db import models


class Order(models.Model):
    reference = models.CharField(max_length=255, unique=True)
    total_cents = models.IntegerField(default=0)
    fulfilled = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]`,
  },
  {
    language: 'python',
    languageLabel: 'Python',
    framework: 'fastapi',
    frameworkLabel: 'FastAPI',
    runtime: 'Python 3.12 / FastAPI',
    orm: 'SQLAlchemy 2 / PyMongo',
    ext: '.py',
    summary: 'Async-first API with Pydantic v2 validation, lifespan hooks, automatic OpenAPI docs, and optional JWT auth.',
    sampleFile: 'app/routers/order.py',
    tree: [
      'app/',
      '  routers/order.py',
      '  config.py',
      '  database.py',
      '  main.py',
      '  models.py',
      '  schemas.py',
      '.env.example',
      'requirements.txt',
    ],
    snippet: `from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models import Order
from app.schemas import OrderCreate, OrderResponse

router = APIRouter(prefix="/api/orders", tags=["Order"])

@router.post("/", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
async def create_order(payload: OrderCreate, db: AsyncSession = Depends(get_db)):
    item = Order(**payload.model_dump())
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return item`,
  },
  {
    language: 'java',
    languageLabel: 'Java',
    framework: 'spring_boot',
    frameworkLabel: 'Spring Boot',
    runtime: 'JDK 21 / Boot 4',
    orm: 'Spring Data JPA / Mongo',
    ext: '.java',
    summary: 'Spring Boot 4 modular starters, Jakarta validation, ProblemDetail error handling, and constructor injection.',
    sampleFile: 'src/main/java/com/example/app/model/Order.java',
    tree: [
      'src/main/java/com/example/app/',
      '  controller/OrderController.java',
      '  exception/GlobalExceptionHandler.java',
      '  model/Order.java',
      '  repository/OrderRepository.java',
      '  service/OrderService.java',
      'src/main/resources/application.properties',
      'pom.xml',
    ],
    snippet: `package com.example.app.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import java.time.Instant;

@Entity
@Table(name = "orders")
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "reference is required")
    @Column(name = "reference", nullable = false, unique = true)
    private String reference;

    private Integer totalCents = 0;
    private Boolean fulfilled = false;
    private Instant createdAt;
}`,
  },
  {
    language: 'php',
    languageLabel: 'PHP',
    framework: 'laravel',
    frameworkLabel: 'Laravel',
    runtime: 'PHP 8.3 / Laravel 12',
    orm: 'Eloquent ORM',
    ext: '.php',
    summary: 'Laravel 12 skeleton with typed casts(), validated resource controllers, deterministic migrations, and JSON API errors.',
    sampleFile: 'app/Models/Order.php',
    tree: [
      'app/',
      '  Http/Controllers/OrderController.php',
      '  Models/Order.php',
      'bootstrap/app.php',
      'database/migrations/',
      '  2026_01_01_000001_create_orders_table.php',
      'routes/api.php',
      'composer.json',
    ],
    snippet: `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;

class Order extends Model
{
    use HasFactory;

    protected $table = 'orders';

    protected $fillable = [
        'reference',
        'total_cents',
        'fulfilled',
    ];

    protected function casts(): array
    {
        return [
            'total_cents' => 'integer',
            'fulfilled' => 'boolean',
        ];
    }
}`,
  },
  {
    language: 'csharp',
    languageLabel: 'C#',
    framework: 'aspnet',
    frameworkLabel: 'ASP.NET Core',
    runtime: '.NET 10 LTS',
    orm: 'EF Core 10 / MongoDB 3',
    ext: '.cs',
    summary: 'File-scoped namespaces, primary-constructor controllers, built-in OpenAPI + Scalar UI, and full CRUD for SQL & MongoDB.',
    sampleFile: 'Models/Order.cs',
    tree: [
      'Controllers/',
      '  OrderController.cs',
      'Data/',
      '  ApplicationDbContext.cs',
      'Models/',
      '  Order.cs',
      'Program.cs',
      'appsettings.json',
    ],
    snippet: `using System.ComponentModel.DataAnnotations;

namespace App.Models;

public class Order
{
    [Key]
    public int Id { get; set; }

    [Required]
    public string Reference { get; set; } = string.Empty;

    public int TotalCents { get; set; } = 0;
    public bool Fulfilled { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}`,
  },
  {
    language: 'rust',
    languageLabel: 'Rust',
    framework: 'axum',
    frameworkLabel: 'Axum',
    runtime: 'Rust / Axum 0.8',
    orm: 'SQLx 0.8 / MongoDB 3',
    ext: '.rs',
    summary: 'High-performance async Rust API on Tokio, Tower HTTP middleware, Serde, SQLx/MongoDB, and optional Argon2 + JWT auth.',
    sampleFile: 'src/handlers/order.rs',
    tree: [
      'migrations/0001_init.sql',
      'src/',
      '  handlers/order.rs',
      '  models/order.rs',
      '  config.rs',
      '  error.rs',
      '  main.rs',
      '  state.rs',
      'Cargo.toml',
    ],
    snippet: `use axum::{extract::{Path, State}, Json};
use crate::{error::AppError, models::order::Order, state::AppState};

pub async fn get_by_id(
    State(state): State<AppState>,
    Path(id): Path<i64>,
) -> Result<Json<Order>, AppError> {
    let item = sqlx::query_as::<_, Order>(
        "SELECT id, reference, total_cents, fulfilled FROM orders WHERE id = $1"
    )
    .bind(id)
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| AppError::NotFound("Order not found".to_string()))?;
    Ok(Json(item))
}`,
  },
];

export const DATABASE_CATALOG = [
  {
    id: 'mongodb',
    label: 'MongoDB',
    engine: 'Document store',
    port: '27017',
    description: 'Flexible JSON document schemas with Mongoose or native drivers pre-configured.',
  },
  {
    id: 'postgresql',
    label: 'PostgreSQL',
    engine: 'Relational SQL',
    port: '5432',
    description: 'ACID-compliant relational tables, typed columns, and unique constraints.',
  },
  {
    id: 'mysql',
    label: 'MySQL',
    engine: 'Relational SQL',
    port: '3306',
    description: 'Widely deployed relational storage with connection pooling and migrations.',
  },
];

export const MODEL_PRESETS = [
  {
    name: 'User',
    crud: true,
    fields: [
      { name: 'email', type: 'String', required: true, unique: true, default: '' },
      { name: 'fullName', type: 'String', required: true, unique: false, default: '' },
      { name: 'role', type: 'String', required: true, unique: false, default: 'member' },
      { name: 'isActive', type: 'Boolean', required: false, unique: false, default: 'true' },
    ],
  },
  {
    name: 'Product',
    crud: true,
    fields: [
      { name: 'sku', type: 'String', required: true, unique: true, default: '' },
      { name: 'title', type: 'String', required: true, unique: false, default: '' },
      { name: 'priceCents', type: 'Number', required: true, unique: false, default: '0' },
      { name: 'inStock', type: 'Boolean', required: false, unique: false, default: 'true' },
    ],
  },
  {
    name: 'AuditLog',
    crud: false,
    fields: [
      { name: 'actorId', type: 'String', required: true, unique: false, default: '' },
      { name: 'action', type: 'String', required: true, unique: false, default: '' },
      { name: 'createdAt', type: 'Date', required: true, unique: false, default: '' },
    ],
  },
];

export const getStackMeta = (frameworkOrLang) => {
  if (!frameworkOrLang) return STACK_CATALOG[0];
  const normalized = frameworkOrLang.toLowerCase();
  return (
    STACK_CATALOG.find((s) => s.framework === normalized) ||
    STACK_CATALOG.find((s) => s.language === normalized) ||
    STACK_CATALOG[0]
  );
};

export const getDatabaseMeta = (dbType) => {
  if (!dbType) return DATABASE_CATALOG[0];
  return DATABASE_CATALOG.find((d) => d.id === dbType.toLowerCase()) || DATABASE_CATALOG[0];
};
