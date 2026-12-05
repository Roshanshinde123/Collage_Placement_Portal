import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PlacementReportSummary } from '@/services/mockReportService';

const CHART_COLORS = ['#095395', '#141D49', '#1D72BC', '#0EA5E9', '#10B981', '#F59E0B'];

export const BranchPlacementChart: React.FC<{
  data: PlacementReportSummary['branchStats'];
}> = ({ data }) => (
  <div className="h-72 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
        <XAxis dataKey="shortBranch" tick={{ fontSize: 12, fill: '#475569' }} />
        <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
        <Tooltip
          contentStyle={{
            borderRadius: '8px',
            border: '1px solid #E2E8F0',
            fontSize: '12px',
          }}
        />
        <Legend wrapperStyle={{ fontSize: '12px' }} />
        <Bar dataKey="totalStudents" name="Total Students" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
        <Bar dataKey="placedStudents" name="Offer Holders" fill="#095395" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </div>
);

export const ApplicationStatusChart: React.FC<{
  data: PlacementReportSummary['applicationStatusStats'];
}> = ({ data }) => (
  <div className="h-72 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="count"
          nameKey="status"
          cx="50%"
          cy="50%"
          innerRadius={52}
          outerRadius={88}
          paddingAngle={3}
        >
          {data.map((entry, idx) => (
            <Cell key={entry.status} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            borderRadius: '8px',
            border: '1px solid #E2E8F0',
            fontSize: '12px',
          }}
        />
        <Legend wrapperStyle={{ fontSize: '11px' }} />
      </PieChart>
    </ResponsiveContainer>
  </div>
);

export const CompanyRecruitmentChart: React.FC<{
  data: PlacementReportSummary['companyStats'];
}> = ({ data }) => (
  <div className="h-72 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
        <XAxis
          dataKey="companyName"
          tickFormatter={(v: string) => v.split(' ')[0]}
          tick={{ fontSize: 12, fill: '#475569' }}
        />
        <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
        <Tooltip
          contentStyle={{
            borderRadius: '8px',
            border: '1px solid #E2E8F0',
            fontSize: '12px',
          }}
        />
        <Legend wrapperStyle={{ fontSize: '12px' }} />
        <Bar dataKey="applicationsCount" name="Applications" fill="#1D72BC" radius={[4, 4, 0, 0]} />
        <Bar dataKey="shortlistedCount" name="Shortlisted" fill="#141D49" radius={[4, 4, 0, 0]} />
        <Bar dataKey="offersCount" name="Offers" fill="#10B981" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </div>
);
