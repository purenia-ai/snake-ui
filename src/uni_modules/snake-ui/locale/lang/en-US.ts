import type { Locale } from '../../libs/config/types';

const enUS: Locale = {
    name: 'en-US',
    label: 'English',
    messages: {
        common: {
            confirm: 'Confirm',
            cancel: 'Cancel',
            close: 'Close',
            loading: 'Loading',
            loadMore: 'Load more',
            noMore: 'No more data',
            empty: 'No data',
            retry: 'Retry'
        },
        image: { loading: 'Loading image', error: 'Image failed to load' },
        loadmore: { loadFailed: 'Load failed' },
        modal: { title: 'Prompt', confirmText: 'Confirm', cancelText: 'Cancel' },
        network: { error: 'Network request failed', canceled: 'Request canceled' },
        search: { placeholder: 'Please enter keywords', actionText: 'Search' },
        picker: { cancelText: 'Cancel', confirmText: 'Confirm', emptyText: 'No data' },
        keyboard: { confirmText: 'Done', deleteText: 'Delete', closeText: 'Hide keyboard' },
        selectPicker: {
            title: 'Select',
            confirmText: 'Confirm',
            closeText: 'Close',
            filterPlaceholder: 'Search',
            emptyText: 'No data',
            noMatchText: 'No matches',
            minText: 'Select at least {n}'
        },
        cascader: {
            title: 'Select',
            confirmText: 'Confirm',
            select: 'Select',
            emptyText: 'No data'
        },
        checkbox: { maxText: 'Select at most {n} items', minText: 'Select at least {n} items' },
        noNetwork: {
            tips: 'Ooops, network disconnected',
            retry: 'Retry',
            noConnection: 'No network connection',
            connected: 'Network connected'
        },
        readMore: { openText: 'Collapse', closeText: 'Read More' },
        link: { mpTips: 'Link copied, please open it in browser' },
        calendar: {
            startText: 'Start',
            endText: 'End',
            toolTip: 'Select date',
            outOfRange: 'Date out of range',
            year: '/',
            month: '',
            sun: 'Sun',
            mon: 'Mon',
            tue: 'Tue',
            wed: 'Wed',
            thu: 'Thu',
            fri: 'Fri',
            sat: 'Sat',
            confirmText: 'Confirm',
            to: ' to ',
            holiday: '休',
            workday: '班'
        },
        countDown: {
            day: 'd',
            hour: 'h',
            minute: 'm',
            second: 's'
        },
        verificationCode: {
            startText: 'Get code',
            changeText: 'Resend in Xs',
            endText: 'Resend'
        },
        upload: {
            uploadImage: 'Upload image',
            uploadVideo: 'Upload video',
            uploadFile: 'Upload file',
            uploadMedia: 'Upload media',
            retry: 'Retry',
            reUpload: 'Uploading again',
            fileNotSupported: 'File selection is not supported on this platform',
            overSize: 'File size exceeds the limit',
            overMaxCount: 'File count exceeds the limit',
            noAction: 'Configure an upload action or uploadRequest',
            uploadFailed: 'Upload failed',
            modalTitle: 'Prompt',
            deleteConfirm: 'Delete this file?',
            modalCancelText: 'Cancel',
            modalConfirmText: 'Confirm',
            terminatedRemove: 'Removal canceled',
            removeSuccess: 'Removed',
            previewFailed: 'Preview failed',
            openFailed: 'Unable to open this file',
            notAllowedExt: 'Unsupported file type: {ext}'
        }
    }
};

export default enUS;
