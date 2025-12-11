import React from 'react';

interface Props {
  onAction: (text: string) => void;
}

const QuickActions: React.FC<Props> = ({ onAction }) => {
  const actions = [
    {
      title: "Daftar Pasien Baru",
      desc: "Registrasi data pasien rawat jalan/inap",
      prompt: "Saya ingin mendaftarkan pasien baru. Mohon pandu saya untuk input data.",
      icon: "M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z",
      color: "bg-blue-50 text-blue-700 border-blue-100 hover:border-blue-300"
    },
    {
      title: "Cek Jadwal Dokter",
      desc: "Lihat ketersediaan dokter spesialis",
      prompt: "Tampilkan jadwal dokter spesialis penyakit dalam untuk minggu ini.",
      icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
      color: "bg-emerald-50 text-emerald-700 border-emerald-100 hover:border-emerald-300"
    },
    {
      title: "Laporan Keuangan",
      desc: "Cek billing atau laporan aset RS",
      prompt: "Tampilkan ringkasan laporan keuangan dan status aset rumah sakit saat ini.",
      icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
      color: "bg-purple-50 text-purple-700 border-purple-100 hover:border-purple-300"
    },
    {
      title: "Info Protokol Medis",
      desc: "Cari SOP atau info penyakit",
      prompt: "Apa SOP penanganan awal untuk pasien dengan gejala demam berdarah?",
      icon: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253",
      color: "bg-amber-50 text-amber-700 border-amber-100 hover:border-amber-300"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {actions.map((action, idx) => (
        <button
          key={idx}
          onClick={() => onAction(action.prompt)}
          className={`flex items-start gap-4 p-4 rounded-xl border transition-all duration-200 hover:shadow-md text-left ${action.color}`}
        >
          <div className={`p-2 rounded-lg bg-white bg-opacity-60`}>
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={action.icon} />
             </svg>
          </div>
          <div>
            <h3 className="font-semibold text-sm mb-1">{action.title}</h3>
            <p className="text-xs opacity-80">{action.desc}</p>
          </div>
        </button>
      ))}
    </div>
  );
};

export default QuickActions;