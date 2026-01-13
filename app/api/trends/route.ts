import { NextResponse } from 'next/server'

export async function GET() {
  const baseUrl = process.env.TRENDS_BASE_URL || 'http://98.92.72.71:8000'
  const response = await fetch(`${baseUrl}/api/v1/trends/top`, {
    next: { revalidate: 60 },
  })

  if (!response.ok) {
    return NextResponse.json(
      { error: 'Failed to fetch trend data' },
      { status: response.status }
    )
  }

  const data = await response.json()
  return NextResponse.json(data)
}
