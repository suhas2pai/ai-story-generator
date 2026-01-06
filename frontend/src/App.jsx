import React from 'react';
import StoryOptionsPage from './pages/StoryOptionsPage';
import StoryViewPage from './pages/StoryViewPage';
import AdminPage from './pages/AdminPage';
import { usePageNavigation } from './hooks/usePageNavigation';
import { AuthProvider } from './hooks/useAuth';

function App() {
  const { currentPage, pageData, goToStoryPage, goToOptionsPage, goToAdminPage } = usePageNavigation();
  
  const handleStoryGenerated = (story, formData) => {
    goToStoryPage(story, formData);
  };

  const handleBackToOptions = () => {
    goToOptionsPage();
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'story':
        return (
          <StoryViewPage
            story={pageData.story}
            formData={pageData.formData}
            onBackToOptions={handleBackToOptions}
          />
        );
      case 'admin':
        return (
          <AdminPage
            onBackToOptions={handleBackToOptions}
          />
        );
      case 'options':
      default:
        return (
          <StoryOptionsPage
            onStoryGenerated={handleStoryGenerated}
            onGoToAdmin={goToAdminPage}
          />
        );
    }
  };

  return (
    <AuthProvider>
      {renderCurrentPage()}
    </AuthProvider>
  );
}

export default App;