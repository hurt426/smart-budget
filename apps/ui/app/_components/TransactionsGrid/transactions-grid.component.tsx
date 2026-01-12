'use client';

import dayjs from 'dayjs';
import { useState } from 'react';
import { IconPlus } from '@tabler/icons-react';
import { DataTable } from 'mantine-datatable';
import { Button, Group, Title } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { usePlaid } from '../../_providers/usePlaid';
import { Transaction } from '@repo/core';
import TransactionForm from '../TransactionForm';

export const TransactionsGrid: React.FC = () => {
  const plaid = usePlaid();
  console.log('usePlaid:', plaid);
  const [opened, { close, open }] = useDisclosure();
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const handleNewTransaction = (transaction: Transaction) => {
    setTransactions((transactions) => [...transactions, transaction]);
    close();
  };
  return (
    <>
      <TransactionForm
        opened={opened}
        close={close}
        onSubmit={handleNewTransaction}
      />
      <Group justify="space-between">
        <Title order={2}>Transactions</Title>
        <Button rightSection={<IconPlus />} onClick={open}>
          Add Transaction
        </Button>
      </Group>
      <DataTable<Transaction>
        columns={[
          { accessor: 'date', render: ({ date }) => dayjs(date).format('l') },
          { accessor: 'payee' },
          { accessor: 'category' },
          { accessor: 'amount' },
          { accessor: 'account' },
          { accessor: 'notes' },
        ]}
        records={transactions}
      />
    </>
  );
};
