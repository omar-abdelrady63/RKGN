export const STACK_CATALOG = [
  {
    language: 'javascript',
    languageLabel: 'JavaScript',
    framework: 'express',
    frameworkLabel: 'Express',
    runtime: 'Node.js 22',
    orm: 'Mongoose / Sequelize',
    ext: '.js',
    summary: 'Minimalist HTTP server with modular routers, controllers, and middleware layers.',
    sampleFile: 'src/models/Order.js',
    tree: [
      'src/',
      '  config/db.js',
      '  controllers/orderController.js',
      '  models/Order.js',
      '  routes/orderRoutes.js',
      '  app.js',
      '.env',
      'package.json',
    ],
    snippet: `const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
  reference: { type: String, required: true, unique: true },
  totalCents: { type: Number, required: true, default: 0 },
  fulfilled: { type: Boolean, default: false },
  placedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Order', OrderSchema);`,
  },
  {
    language: 'typescript',
    languageLabel: 'TypeScript',
    framework: 'nest',
    frameworkLabel: 'NestJS',
    runtime: 'Node.js + TS 5',
    orm: 'TypeORM / Mongoose',
    ext: '.ts',
    summary: 'Opinionated dependency-injected modules, DTO validation, and strict typing.',
    sampleFile: 'src/orders/orders.controller.ts',
    tree: [
      'src/',
      '  orders/',
      '    entities/order.entity.ts',
      '    orders.controller.ts',
      '    orders.module.ts',
      '    orders.service.ts',
      '  app.module.ts',
      '  main.ts',
      'tsconfig.json',
    ],
    snippet: `import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  create(@Body() payload: CreateOrderDto) {
    return this.ordersService.create(payload);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }
}`,
  },
  {
    language: 'python',
    languageLabel: 'Python',
    framework: 'django',
    frameworkLabel: 'Django',
    runtime: 'Python 3.12',
    orm: 'Django ORM + DRF',
    ext: '.py',
    summary: 'Batteries-included models, admin registration, and optional Django REST Framework views.',
    sampleFile: 'api/models.py',
    tree: [
      'core/',
      '  settings.py',
      '  urls.py',
      'api/',
      '  models.py',
      '  serializers.py',
      '  views.py',
      'manage.py',
      'requirements.txt',
    ],
    snippet: `from django.db import models

class Order(models.Model):
    reference = models.CharField(max_length=120, unique=True)
    total_cents = models.IntegerField(default=0)
    fulfilled = models.BooleanField(default=False)
    placed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-placed_at']`,
  },
  {
    language: 'java',
    languageLabel: 'Java',
    framework: 'spring_boot',
    frameworkLabel: 'Spring Boot',
    runtime: 'JDK 21 / Maven',
    orm: 'Spring Data JPA',
    ext: '.java',
    summary: 'Layered REST controllers, repository interfaces, and application properties pre-wired.',
    sampleFile: 'src/main/java/com/app/model/Order.java',
    tree: [
      'src/main/java/com/app/',
      '  controller/OrderController.java',
      '  model/Order.java',
      '  repository/OrderRepository.java',
      '  Application.java',
      'src/main/resources/application.properties',
      'pom.xml',
    ],
    snippet: `package com.app.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "orders")
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String reference;

    private Integer totalCents = 0;
    private Boolean fulfilled = false;
    private Instant placedAt = Instant.now();
}`,
  },
  {
    language: 'php',
    languageLabel: 'PHP',
    framework: 'laravel',
    frameworkLabel: 'Laravel',
    runtime: 'PHP 8.3 / Composer',
    orm: 'Eloquent ORM',
    ext: '.php',
    summary: 'Eloquent models, database migrations, resource controllers, and API routing.',
    sampleFile: 'app/Models/Order.php',
    tree: [
      'app/',
      '  Http/Controllers/OrderController.php',
      '  Models/Order.php',
      'database/migrations/',
      '  create_orders_table.php',
      'routes/api.php',
      'composer.json',
    ],
    snippet: `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class Order extends Model
{
    protected $fillable = [
        'reference',
        'total_cents',
        'fulfilled',
        'placed_at',
    ];

    protected $casts = [
        'fulfilled' => 'boolean',
        'placed_at' => 'datetime',
    ];
}`,
  },
  {
    language: 'csharp',
    languageLabel: 'C#',
    framework: 'aspnet',
    frameworkLabel: 'ASP.NET Core',
    runtime: '.NET 8',
    orm: 'Entity Framework Core',
    ext: '.cs',
    summary: 'Minimal-overhead API controllers, DbContext configuration, and strongly typed models.',
    sampleFile: 'Models/Order.cs',
    tree: [
      'Controllers/',
      '  OrdersController.cs',
      'Data/',
      '  AppDbContext.cs',
      'Models/',
      '  Order.cs',
      'Program.cs',
      'appsettings.json',
    ],
    snippet: `using System;
using System.ComponentModel.DataAnnotations;

namespace App.Models
{
    public class Order
    {
        public int Id { get; set; }

        [Required]
        public string Reference { get; set; } = string.Empty;

        public int TotalCents { get; set; }
        public bool Fulfilled { get; set; }
        public DateTime PlacedAt { get; set; } = DateTime.UtcNow;
    }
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
    STACK_CATALOG.find(
      (s) => s.framework === normalized || s.language === normalized
    ) || STACK_CATALOG[0]
  );
};

export const getDatabaseMeta = (dbType) => {
  if (!dbType) return DATABASE_CATALOG[0];
  return DATABASE_CATALOG.find((d) => d.id === dbType.toLowerCase()) || DATABASE_CATALOG[0];
};
