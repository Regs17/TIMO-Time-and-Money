import { Compass } from 'lucide-react';
import AgendaManager from '../../components/AgendaManager';
import { externalAgendaService } from '../../services/scheduleService';

export default function AgendaEksternal() {
  return (
    <AgendaManager
      service={externalAgendaService}
      title="Agenda Luar & Eksternal"
      subtitle="Aktivitas komunitas, kerja part-time, dan agenda pribadi di luar kampus"
      addButtonLabel="Tambah Agenda Luar"
      badgeLabel="Agenda Eksternal"
      emptyTitle="Belum ada agenda eksternal"
      emptyDescription="Catat jadwal kegiatan di luar kampus untuk menyeimbangkan waktu kuliahmu."
      icon={Compass}
      hasOrganizer={false}
    />
  );
}
