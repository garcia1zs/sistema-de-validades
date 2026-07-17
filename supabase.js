const SUPABASE_URL = 'https://ynjhqtxrzaytwgqwnpev.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InluamhxdHhyemF5dHdncXducGV2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQyMzM5NjMsImV4cCI6MjA5OTgwOTk2M30.zXl3Gk7D-3NZX0gwLJ-QwZEdulopzo_7lMI7bFPrf3o';

// Mudamos o 'const supabase' para 'window.supabase'. 
// Isso substitui a biblioteca vazia pelo seu Cliente Conectado em todo o sistema!
window.supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);