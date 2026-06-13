use rusqlite::{Connection, Result};
use std::path::PathBuf;

pub fn get_db_path() -> PathBuf {
    let mut path = std::env::current_dir().unwrap_or_else(|_| PathBuf::from("."));
    path.push("insideredge_data");
    path.push("insideredge.db");
    path
}

pub fn init_db() -> Result<Connection> {
    let db_path = get_db_path();
    
    // Create parent directory if it doesn't exist
    if let Some(parent) = db_path.parent() {
        std::fs::create_dir_all(parent).unwrap_or_else(|_| {
            println!("Warning: Could not create data directory");
        });
    }
    
    let conn = Connection::open(&db_path)?;
    
    // Run migrations
    let migration_sql = include_str!("../migrations/001_initial.sql");
    conn.execute_batch(migration_sql)?;
    
    Ok(conn)
}
