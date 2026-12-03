import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';

const ODISHA_API = process.env.ODISHA_BACKEND_URL || 'http://localhost:4001';
const INTERNAL_SECRET =
  process.env.CENTRAL_INTERNAL_SERVICE_SECRET || 'stwapy-internal-service-hmac-secret-xyz-789';

function buildSignedHeaders(extra?: Record<string, string>): Record<string, string> {
  const ts = Date.now().toString();
  const userId = 'admin-portal-super';
  const userRole = 'SUPER_ADMIN';
  const userState = 'OD';
  const payload = `${ts}:${userId}:${userRole}:${userState}`;
  const sig = crypto.createHmac('sha256', INTERNAL_SECRET).update(payload, 'utf8').digest('hex');

  return {
    'Content-Type': 'application/json',
    'x-stwapy-signature': sig,
    'x-stwapy-timestamp': ts,
    'x-stwapy-user-id': userId,
    'x-stwapy-user-role': userRole,
    'x-stwapy-user-state': userState,
    'x-stwapy-user-email': 'admin@stwapy.com',
    ...extra,
  };
}

async function forward(path: string, method: string, body?: unknown) {
  const res = await fetch(`${ODISHA_API}${path}`, {
    method,
    headers: buildSignedHeaders(),
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });
  const data = await res.json().catch(() => ({ success: false, message: 'Invalid JSON from backend-odisha' }));
  return NextResponse.json(data, { status: res.status });
}

export async function GET() {
  try {
    return await forward('/api/v1/admin/business/overview', 'GET');
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err?.message || 'Unable to connect to Odisha backend' },
      { status: 502 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    if (body?.action === 'reset_slabs') {
      return await forward('/api/v1/admin/business/fee-slabs/reset', 'POST', {});
    }
    return await forward('/api/v1/admin/business/fee-slabs', 'POST', body);
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err?.message || 'Failed to create fee slab' },
      { status: 502 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { type, id, ...updates } = body || {};
    if (!id) {
      return NextResponse.json({ success: false, message: 'id is required' }, { status: 400 });
    }
    if (type === 'boost_plan') {
      return await forward(`/api/v1/admin/business/boost-plans/${encodeURIComponent(id)}`, 'PATCH', updates);
    }
    return await forward(`/api/v1/admin/business/fee-slabs/${encodeURIComponent(id)}`, 'PATCH', updates);
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err?.message || 'Failed to update business settings' },
      { status: 502 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, message: 'id query param is required' }, { status: 400 });
    }
    return await forward(`/api/v1/admin/business/fee-slabs/${encodeURIComponent(id)}`, 'DELETE');
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err?.message || 'Failed to delete fee slab' },
      { status: 502 }
    );
  }
}
