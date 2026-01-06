import { useState } from 'react';

export const usePageNavigation = () => {
    const [currentPage, setCurrentPage] = useState('options'); // 'options', 'story', 'library', 'admin'
    const [pageData, setPageData] = useState({});

    const goToStoryPage = (story, formData) => {
        setPageData({ story, formData });
        setCurrentPage('story');
    };

    const goToOptionsPage = () => {
        setCurrentPage('options');
        setPageData({});
    };

    const goToLibraryPage = () => {
        setCurrentPage('library');
        setPageData({});
    };

    const goToAdminPage = () => {
        setCurrentPage('admin');
        setPageData({});
    };

    return {
        currentPage,
        pageData,
        goToStoryPage,
        goToOptionsPage,
        goToLibraryPage,
        goToAdminPage
    };
};