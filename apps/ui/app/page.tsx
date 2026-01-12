import type { Link } from '@repo/core';
// import { prisma } from '@repo/db';
import TransactionsGrid from './_components/TransactionsGrid';

async function getLinks(): Promise<Link[]> {
  try {
    const res = await fetch('http://localhost:3000/links', {
      cache: 'no-store',
    });

    if (!res.ok) {
      throw new Error('Failed to fetch links');
    }

    return res.json();
  } catch (error) {
    console.error('Error fetching links:', error);
    return [];
  }
}

export default async function HomePage() {
  const links = await getLinks();
  // const user = await prisma.user.findFirst();
  // console.log('HomePage:', { links, user });
  return <TransactionsGrid />;
}
