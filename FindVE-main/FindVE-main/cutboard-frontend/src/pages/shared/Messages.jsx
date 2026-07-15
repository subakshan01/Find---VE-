import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Lock, Search, Clock } from 'lucide-react';
import api from '../../lib/api';
import useAuthStore from '../../store/useAuthStore';

const Messages = () => {
  const { user } = useAuthStore();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get('/projects');
        setProjects(res.data);
      } catch (err) {
        console.error('Failed to load messages', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const filteredProjects = projects.filter(p => 
    p.jobs?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.client?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.editor?.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="p-8 text-center text-text-muted">Loading messages...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-140px)] flex flex-col glass-card overflow-hidden">
      
      {/* Header */}
      <div className="p-5 border-b border-border-color bg-surface/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-text-main text-bg flex items-center justify-center">
            <MessageSquare size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold">Messages</h1>
            <p className="text-xs text-emerald-500 flex items-center gap-1 mt-0.5">
              <Lock size={10} /> End-to-End Encrypted
            </p>
          </div>
        </div>
        
        <div className="relative w-full sm:max-w-xs">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={14} className="text-text-muted" />
          </div>
          <input
            type="text"
            placeholder="Search conversations..."
            className="input-field pl-9 h-9 text-sm rounded-full bg-surface"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-4">
        {filteredProjects.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <MessageSquare size={32} className="text-text-muted mb-4 opacity-50" />
            <h3 className="text-lg font-medium">No conversations yet</h3>
            <p className="text-sm text-text-muted max-w-sm mt-1">
              When you hire an editor or get hired, your secure project chat will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-3">
            {filteredProjects.map((project) => {
              const isClient = user.id === project.client_id;
              const otherParty = isClient ? project.editor?.email : project.client?.email;
              const linkPrefix = isClient ? '/client' : '/editor';
              
              return (
                <Link 
                  key={project.id} 
                  to={`${linkPrefix}/project/${project.id}`}
                  className="flex items-center gap-4 p-4 rounded-xl border border-border-color hover:bg-surface transition-all group"
                >
                  <div className="w-12 h-12 rounded-full bg-surface border border-border-color flex items-center justify-center text-lg font-bold text-text-muted shrink-0">
                    {otherParty?.charAt(0).toUpperCase()}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-1">
                      <h4 className="font-medium text-text-main truncate pr-4">{otherParty}</h4>
                      <span className="text-xs text-text-muted whitespace-nowrap flex items-center gap-1">
                        <Clock size={11} />
                        {new Date(project.updated_at).toLocaleDateString()}
                      </span>
                    </div>
                    
                    <p className="text-sm text-text-muted truncate">
                      Project: {project.jobs?.title || 'Workspace'}
                    </p>
                    
                    <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-medium bg-surface text-text-muted">
                      <Lock size={10} /> Secure Chat
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Messages;
