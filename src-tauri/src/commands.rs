use serde::{Deserialize, Serialize};
use tauri::State;
use crate::state::AppState;

#[derive(Debug, Serialize, Deserialize)]
pub struct Trade {
    pub id: String,
    pub symbol: String,
    pub side: String,
    pub entry: f64,
    pub exit: Option<f64>,
    pub size: i32,
    pub opened_at: i64,
    pub closed_at: Option<i64>,
    pub pnl: Option<f64>,
    pub pnl_pct: Option<f64>,
    pub grade: Option<String>,
    pub notes: Option<String>,
    pub plan: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Alert {
    pub id: String,
    pub symbol: String,
    pub r#type: String,
    pub condition: String,
    pub value: f64,
    pub enabled: bool,
    pub created_at: i64,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct AlertHistory {
    pub id: String,
    pub alert_id: String,
    pub symbol: String,
    pub r#type: String,
    pub message: String,
    pub triggered_at: i64,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ChatMessage {
    pub id: String,
    pub role: String,
    pub content: String,
    pub ticker: Option<String>,
    pub created_at: i64,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ClaudeRequest {
    pub model: String,
    pub max_tokens: i32,
    pub system: String,
    pub messages: Vec<ClaudeMessage>,
    pub stream: bool,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ClaudeMessage {
    pub role: String,
    pub content: String,
}

#[tauri::command]
pub async fn http_get(url: String, headers: Vec<(String, String)>) -> Result<String, String> {
    println!("HTTP GET request to: {}", url);
    println!("Headers: {:?}", headers);
    
    let client = reqwest::Client::new();
    let mut request = client.get(&url);
    
    for (key, value) in headers {
        request = request.header(&key, &value);
    }
    
    let response = request.send().await.map_err(|e| {
        println!("HTTP GET error: {}", e);
        e.to_string()
    })?;
    
    let status = response.status();
    println!("HTTP GET response status: {}", status);
    
    let text = response.text().await.map_err(|e| {
        println!("HTTP GET text error: {}", e);
        e.to_string()
    })?;
    
    println!("HTTP GET response length: {}", text.len());
    
    Ok(text)
}

#[tauri::command]
pub async fn http_post(url: String, headers: Vec<(String, String)>, body: String) -> Result<String, String> {
    println!("HTTP POST request to: {}", url);
    println!("Headers: {:?}", headers);
    println!("Body length: {}", body.len());
    
    let client = reqwest::Client::new();
    let mut request = client.post(&url);
    
    for (key, value) in headers {
        request = request.header(&key, &value);
    }
    
    let response = request.body(body).send().await.map_err(|e| {
        println!("HTTP POST error: {}", e);
        e.to_string()
    })?;
    
    let status = response.status();
    println!("HTTP POST response status: {}", status);
    
    let text = response.text().await.map_err(|e| {
        println!("HTTP POST text error: {}", e);
        e.to_string()
    })?;
    
    println!("HTTP POST response length: {}", text.len());
    
    Ok(text)
}

#[tauri::command]
pub fn get_trades(state: State<AppState>) -> Result<Vec<Trade>, String> {
    let db = state.db.lock().unwrap();
    let mut stmt = db.prepare("SELECT * FROM trades ORDER BY opened_at DESC").map_err(|e| e.to_string())?;
    
    let trades = stmt
        .query_map([], |row| {
            Ok(Trade {
                id: row.get(0)?,
                symbol: row.get(1)?,
                side: row.get(2)?,
                entry: row.get(3)?,
                exit: row.get(4)?,
                size: row.get(5)?,
                opened_at: row.get(6)?,
                closed_at: row.get(7)?,
                pnl: row.get(8)?,
                pnl_pct: row.get(9)?,
                grade: row.get(10)?,
                notes: row.get(11)?,
                plan: row.get(12)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    
    Ok(trades)
}

#[tauri::command]
pub fn save_trade(state: State<AppState>, trade: Trade) -> Result<(), String> {
    let db = state.db.lock().unwrap();
    
    db.execute(
        "INSERT OR REPLACE INTO trades (id, symbol, side, entry, exit, size, opened_at, closed_at, pnl, pnl_pct, grade, notes, plan) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)",
        rusqlite::params![
            trade.id,
            trade.symbol,
            trade.side,
            trade.entry,
            trade.exit,
            trade.size,
            trade.opened_at,
            trade.closed_at,
            trade.pnl,
            trade.pnl_pct,
            trade.grade,
            trade.notes,
            trade.plan,
        ],
    ).map_err(|e| e.to_string())?;
    
    Ok(())
}

#[tauri::command]
pub fn update_trade(state: State<AppState>, trade: Trade) -> Result<(), String> {
    save_trade(state, trade)
}

#[tauri::command]
pub fn delete_trade(state: State<AppState>, id: String) -> Result<(), String> {
    let db = state.db.lock().unwrap();
    db.execute("DELETE FROM trades WHERE id = ?1", [&id]).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn get_alerts(state: State<AppState>) -> Result<Vec<Alert>, String> {
    let db = state.db.lock().unwrap();
    let mut stmt = db.prepare("SELECT * FROM alerts ORDER BY created_at DESC").map_err(|e| e.to_string())?;
    
    let alerts = stmt
        .query_map([], |row| {
            Ok(Alert {
                id: row.get(0)?,
                symbol: row.get(1)?,
                r#type: row.get(2)?,
                condition: row.get(3)?,
                value: row.get(4)?,
                enabled: row.get::<_, i32>(5)? == 1,
                created_at: row.get(6)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    
    Ok(alerts)
}

#[tauri::command]
pub fn save_alert(state: State<AppState>, alert: Alert) -> Result<(), String> {
    let db = state.db.lock().unwrap();
    
    db.execute(
        "INSERT OR REPLACE INTO alerts (id, symbol, type, condition, value, enabled, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
        rusqlite::params![
            alert.id,
            alert.symbol,
            alert.r#type,
            alert.condition,
            alert.value,
            alert.enabled,
            alert.created_at,
        ],
    ).map_err(|e| e.to_string())?;
    
    Ok(())
}

#[tauri::command]
pub fn delete_alert(state: State<AppState>, id: String) -> Result<(), String> {
    let db = state.db.lock().unwrap();
    db.execute("DELETE FROM alerts WHERE id = ?1", [&id]).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn toggle_alert(state: State<AppState>, id: String) -> Result<(), String> {
    let db = state.db.lock().unwrap();
    db.execute("UPDATE alerts SET enabled = NOT enabled WHERE id = ?1", [&id]).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn get_alert_history(state: State<AppState>) -> Result<Vec<AlertHistory>, String> {
    let db = state.db.lock().unwrap();
    let mut stmt = db.prepare("SELECT * FROM alert_history ORDER BY triggered_at DESC LIMIT 50").map_err(|e| e.to_string())?;
    
    let history = stmt
        .query_map([], |row| {
            Ok(AlertHistory {
                id: row.get(0)?,
                alert_id: row.get(1)?,
                symbol: row.get(2)?,
                r#type: row.get(3)?,
                message: row.get(4)?,
                triggered_at: row.get(5)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    
    Ok(history)
}

#[tauri::command]
pub fn get_chat_history(state: State<AppState>) -> Result<Vec<ChatMessage>, String> {
    let db = state.db.lock().unwrap();
    let mut stmt = db.prepare("SELECT * FROM chat_messages ORDER BY created_at ASC").map_err(|e| e.to_string())?;
    
    let messages = stmt
        .query_map([], |row| {
            Ok(ChatMessage {
                id: row.get(0)?,
                role: row.get(1)?,
                content: row.get(2)?,
                ticker: row.get(3)?,
                created_at: row.get(4)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    
    Ok(messages)
}

#[tauri::command]
pub fn save_chat_message(state: State<AppState>, message: ChatMessage) -> Result<(), String> {
    let db = state.db.lock().unwrap();
    
    db.execute(
        "INSERT OR REPLACE INTO chat_messages (id, role, content, ticker, created_at) VALUES (?1, ?2, ?3, ?4, ?5)",
        rusqlite::params![
            message.id,
            message.role,
            message.content,
            message.ticker,
            message.created_at,
        ],
    ).map_err(|e| e.to_string())?;
    
    Ok(())
}

#[tauri::command]
pub fn get_watchlist(state: State<AppState>) -> Result<Vec<String>, String> {
    let db = state.db.lock().unwrap();
    let mut stmt = db.prepare("SELECT symbol FROM watchlist").map_err(|e| e.to_string())?;
    
    let symbols = stmt
        .query_map([], |row| row.get(0))
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    
    Ok(symbols)
}

#[tauri::command]
pub fn save_watchlist(state: State<AppState>, symbols: Vec<String>) -> Result<(), String> {
    let db = state.db.lock().unwrap();
    
    // Clear existing watchlist
    db.execute("DELETE FROM watchlist", []).map_err(|e| e.to_string())?;
    
    // Insert new symbols
    for symbol in symbols {
        db.execute("INSERT INTO watchlist (symbol) VALUES (?1)", [&symbol]).map_err(|e| e.to_string())?;
    }
    
    Ok(())
}

#[tauri::command]
pub fn get_config(state: State<AppState>, key: String) -> Result<Option<String>, String> {
    let db = state.db.lock().unwrap();
    let mut stmt = db.prepare("SELECT value FROM config WHERE key = ?1").map_err(|e| e.to_string())?;
    
    let value = stmt
        .query_row([&key], |row| row.get(0))
        .ok();
    
    Ok(value)
}

#[tauri::command]
pub fn set_config(state: State<AppState>, key: String, value: String) -> Result<(), String> {
    let db = state.db.lock().unwrap();
    
    db.execute(
        "INSERT OR REPLACE INTO config (key, value) VALUES (?1, ?2)",
        [&key, &value],
    ).map_err(|e| e.to_string())?;
    
    Ok(())
}
