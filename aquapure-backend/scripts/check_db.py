import sqlite3
conn = sqlite3.connect('aquapure.db')
cur = conn.cursor()
for tbl in ['users', 'water_analyses', 'batch_uploads']:
    try:
        cur.execute(f'SELECT COUNT(*) FROM {tbl}')
        print(tbl, cur.fetchone()[0])
    except Exception as e:
        print(tbl, 'ERROR', e)
conn.close()
