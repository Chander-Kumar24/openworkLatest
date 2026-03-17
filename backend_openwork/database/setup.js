import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
const schema = fs.readFileSync(schemaPath, 'utf-8');

console.log('OpenWork Database Schema');
console.log('========================\n');
console.log('This schema should be executed in your Supabase SQL Editor.\n');
console.log('Steps to set up:');
console.log('1. Go to your Supabase project\n2. Click "SQL Editor" on the left sidebar\n3. Click "New Query"');
console.log('4. Copy and paste the entire schema below');
console.log('5. Click "Run"\n');
console.log('Schema:\n');
console.log(schema);
