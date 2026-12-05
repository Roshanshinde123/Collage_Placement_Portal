import React, { useState } from 'react';
import { Edit2, Layers, PlusCircle } from 'lucide-react';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { DepartmentInfo, EngineeringBranch } from '@/types';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardHeader } from '@/components/common/Card';
import { Modal } from '@/components/common/Modal';
import { AdminLayout } from './AdminLayout';

const ALL_BRANCHES: EngineeringBranch[] = [
  'Computer Engineering',
  'Information Technology',
  'Electronics & Telecommunication',
  'Mechanical Engineering',
  'Chemical Engineering',
  'Civil Engineering',
];

export const AdminDepartmentsPage: React.FC = () => {
  const { dataset, saveDepartment } = useDemoData();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DepartmentInfo | null>(null);
  const [name, setName] = useState<EngineeringBranch>('Computer Engineering');
  const [school, setSchool] = useState('School of Computer Engineering');
  const [hodOrCoordinator, setHodOrCoordinator] = useState('');
  const [intakeCapacity, setIntakeCapacity] = useState(120);
  const [activeBatch, setActiveBatch] = useState(2027);

  const openAdd = () => {
    setEditing(null);
    setName('Computer Engineering');
    setSchool('School of Computer Engineering');
    setHodOrCoordinator('');
    setIntakeCapacity(120);
    setActiveBatch(2027);
    setModalOpen(true);
  };

  const openEdit = (dept: DepartmentInfo) => {
    setEditing(dept);
    setName(dept.name);
    setSchool(dept.school);
    setHodOrCoordinator(dept.hodOrCoordinator);
    setIntakeCapacity(dept.intakeCapacity);
    setActiveBatch(dept.activeBatch);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!school.trim() || !hodOrCoordinator.trim()) return;
    saveDepartment({
      id: editing?.id,
      name,
      school: school.trim(),
      hodOrCoordinator: hodOrCoordinator.trim(),
      intakeCapacity: Number(intakeCapacity),
      activeBatch: Number(activeBatch),
    });
    setModalOpen(false);
    showToast(editing ? 'Department updated' : 'Department saved', 'success', name);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
              Department Management
            </h1>
            <p className="text-xs text-[#667085]">
              Manage MITAOE engineering schools, department coordinators, batch intake capacity, and verification progress.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={openAdd}>
            <PlusCircle className="h-4 w-4" /> Add / Configure Department
          </Button>
        </div>

        <Card>
          <CardHeader
            title={`Academic Departments (${dataset.departments.length})`}
            subtitle="Linked directly with Student cohort counts and Faculty placement coordinators"
          />
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {dataset.departments.map((dept) => {
              const cohort = dataset.students.filter((s) => s.branch === dept.name);
              const verified = cohort.filter((s) => s.academicVerified).length;
              return (
                <div
                  key={dept.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E7EE] bg-white p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FC] text-[#075A96]">
                          <Layers className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-[#14264B]">{dept.name}</h3>
                          <p className="text-[11px] text-[#667085]">{dept.school}</p>
                        </div>
                      </div>
                      <Badge tone="brand">Batch {dept.activeBatch}</Badge>
                    </div>

                    <div className="mt-3 space-y-1 rounded-lg bg-[#F4F6F9] p-3 text-xs">
                      <p className="text-[#202B3C]">
                        <strong>Coordinator:</strong> {dept.hodOrCoordinator}
                      </p>
                      <p className="text-[#667085]">
                        Intake Capacity: <strong>{dept.intakeCapacity}</strong> • Registered:{' '}
                        <strong>{cohort.length}</strong> • Verified: <strong>{verified}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end border-t border-[#E2E7EE] pt-2.5">
                    <Button variant="outline" size="xs" onClick={() => openEdit(dept)}>
                      <Edit2 className="h-3.5 w-3.5" /> Edit Department
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Configure Engineering Department'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#202B3C]">Branch Name</label>
            <select
              value={name}
              onChange={(e) => setName(e.target.value as EngineeringBranch)}
              className="mt-1 w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-sm"
            >
              {ALL_BRANCHES.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#202B3C]">MITAOE School</label>
            <input
              type="text"
              required
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E2E7EE] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#202B3C]">
              HOD / Faculty Coordinator
            </label>
            <input
              type="text"
              required
              value={hodOrCoordinator}
              onChange={(e) => setHodOrCoordinator(e.target.value)}
              placeholder="e.g., Dr. Amit Patil"
              className="mt-1 w-full rounded-lg border border-[#E2E7EE] px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#202B3C]">Intake Capacity</label>
              <input
                type="number"
                min={30}
                value={intakeCapacity}
                onChange={(e) => setIntakeCapacity(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[#E2E7EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#202B3C]">Active Batch</label>
              <input
                type="number"
                value={activeBatch}
                onChange={(e) => setActiveBatch(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[#E2E7EE] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Department
            </Button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
};
