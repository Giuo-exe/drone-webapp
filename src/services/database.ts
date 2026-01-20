import { supabase } from '../lib/supabase';
import type { DbMission, DbVideo } from '../lib/supabase';

export const MissionService = {
  async getAll(): Promise<DbMission[]> {
    if (!supabase) {
      console.warn('Supabase client not initialized (missing .env variables). Using local mode.');
      return [];
    }

    const { data, error } = await supabase
      .from('missions')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.warn('Error fetching missions:', error.message);
      return [];
    }
    return data || [];
  },

  async create(mission: Omit<DbMission, 'id' | 'created_at'>): Promise<DbMission | null> {
    if (!supabase) return null;

    const { data, error } = await supabase
      .from('missions')
      .insert(mission)
      .select()
      .single();
    
    if (error) {
      console.error('Error creating mission:', error.message);
      return null;
    }
    return data;
  },

  async update(id: string, updates: Partial<DbMission>): Promise<void> {
    if (!supabase) return;

    const { error } = await supabase
      .from('missions')
      .update(updates)
      .eq('id', id);
    
    if (error) console.error('Error updating mission:', error.message);
  },
};

export const VideoService = {
  async getAll(): Promise<DbVideo[]> {
    if (!supabase) {
      console.warn('Supabase client not initialized. Using local video mock mode.');
      return [];
    }

    const { data, error } = await supabase
      .from('videos')
      .select('*')
      .order('recorded_at', { ascending: false });
    
    if (error) {
      console.warn('Error fetching videos:', error.message);
      return [];
    }
    return data || [];
  },

  async getByMission(missionId: string): Promise<DbVideo[]> {
    if (!supabase) return [];

    const { data, error } = await supabase
      .from('videos')
      .select('*')
      .eq('mission_id', missionId);
    
    if (error) throw error;
    return data || [];
  },

  async delete(id: string): Promise<void> {
    if (!supabase) return;

    const { error } = await supabase
      .from('videos')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  },

  getDownloadUrl(videoPath: string): string {
    if (!supabase) return '#';

    const { data } = supabase.storage
      .from('videos')
      .getPublicUrl(videoPath);
    
    return data.publicUrl;
  },
};
