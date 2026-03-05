import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

/**
 * Custom themed SweetAlert2 instance for FoodieExpress
 */
export const Alerts = MySwal.mixin({
  customClass: {
    confirmButton: 'bg-brand hover:bg-brand-dark text-white font-bold py-3 px-8 rounded-2xl shadow-lg shadow-brand/20 transition-all border-0 mx-2',
    cancelButton: 'bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3 px-8 rounded-2xl transition-all border-0 mx-2',
    popup: 'rounded-[2.5rem] border-0 shadow-2xl p-8',
    title: 'text-2xl font-extrabold text-slate-900 mb-2',
    htmlContainer: 'text-slate-500 leading-relaxed font-medium',
  },
  buttonsStyling: false,
  showClass: {
    popup: 'animate__animated animate__zoomIn animate__faster'
  },
  hideClass: {
    popup: 'animate__animated animate__zoomOut animate__faster'
  }
});

export const confirmDelete = async (itemName: string) => {
  return await Alerts.fire({
    title: 'Delete Menu Item?',
    html: `Are you sure you want to delete <b class="text-slate-900">"${itemName}"</b>? <br/> This action cannot be undone.`,
    icon: 'warning',
    iconColor: '#f97316',
    showCancelButton: true,
    confirmButtonText: 'Yes, Delete',
    cancelButtonText: 'Cancel',
    reverseButtons: true,
  });
};
