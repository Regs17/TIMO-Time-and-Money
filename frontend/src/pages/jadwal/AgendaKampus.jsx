import { Building2 } from 'lucide-react';
import AgendaManager from '../../components/AgendaManager';
import { campusAgendaService } from '../../services/scheduleService';

export default function AgendaKampus() {
  return (
    <AgendaManager
      service={campusAgendaService}
      title="Agenda Kuliah & Kampus"
      subtitle="Kegiatan akademik, organisasi, seminar, dan rapat kampus"
      addButtonLabel="Tambah Agenda Kampus"
      badgeLabel="Agenda Kampus"
      emptyTitle="Belum ada agenda kampus"
      emptyDescription="Tambahkan agenda kegiatan kampus, organisasi, atau seminar agar tidak terlewat."
      icon={Building2}
      hasOrganizer
    />
  );
}
