import { createBrowserRouter, type RouteObject } from 'react-router';

import { DashboardPage } from '@/pages/dashboard';
import { NotFoundPage } from '@/pages/not-found';
import { SectionStubPage } from '@/pages/section-stub';
import { SupplyCapacityPage } from '@/pages/supply-capacity';
import { SECTIONS, SUPPLY_PATH } from '@/shared/config';

import { RootLayout } from './layouts/RootLayout';

const routes: RouteObject[] = [
  { index: true, element: <DashboardPage /> },
  { path: `${SUPPLY_PATH}/:code?`, element: <SupplyCapacityPage /> },
  ...SECTIONS.filter((x) => !x.ready).map((x) => ({ path: x.id, element: <SectionStubPage key={x.id} id={x.id} /> })),
  { path: '*', element: <NotFoundPage /> },
];

export const router = createBrowserRouter([{ element: <RootLayout />, children: routes }]);
