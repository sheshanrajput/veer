import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import util from 'util';
import { PrismaClient } from '@prisma/client';

const execPromise = util.promisify(exec);

export async function GET() {
  const diagnostics = {};
  
  try {
    // 1. Check current prisma client keys
    const tempPrisma = new PrismaClient();
    diagnostics.availableModels = Object.keys(tempPrisma).filter(key => !key.startsWith('_'));
    
    // 2. Try running prisma generate
    diagnostics.generateOutput = {};
    try {
      const { stdout, stderr } = await execPromise('npx prisma generate');
      diagnostics.generateOutput.success = true;
      diagnostics.generateOutput.stdout = stdout;
      diagnostics.generateOutput.stderr = stderr;
    } catch (generateErr) {
      diagnostics.generateOutput.success = false;
      diagnostics.generateOutput.error = generateErr.message;
      diagnostics.generateOutput.stdout = generateErr.stdout;
      diagnostics.generateOutput.stderr = generateErr.stderr;
    }

    // 3. Try running prisma db push (to sync DB)
    diagnostics.dbPushOutput = {};
    try {
      const { stdout, stderr } = await execPromise('npx prisma db push');
      diagnostics.dbPushOutput.success = true;
      diagnostics.dbPushOutput.stdout = stdout;
      diagnostics.dbPushOutput.stderr = stderr;
    } catch (pushErr) {
      diagnostics.dbPushOutput.success = false;
      diagnostics.dbPushOutput.error = pushErr.message;
      diagnostics.dbPushOutput.stdout = pushErr.stdout;
      diagnostics.dbPushOutput.stderr = pushErr.stderr;
    }

    // 4. Check model keys again after generating
    const newPrisma = new PrismaClient();
    diagnostics.newAvailableModels = Object.keys(newPrisma).filter(key => !key.startsWith('_'));
    
  } catch (err) {
    diagnostics.globalError = err.message;
  }

  return NextResponse.json(diagnostics);
}
