# Redmine Wiki UNC Extended

このプラグインを使うと、Redmine の Wiki エディタでネットワーク上の共有ファイルやフォルダへの UNC リンクを作成できます。
また、HTTP、Markdown、Textile リンクにも対応し、カスタムフィールドでも利用できます。

これは以下のプラグインのフォークです。

- オリジナル版: https://github.com/bearmini/redmine_wiki_unc

Takashi Oguma 氏には感謝いたします。

## オリジナルプラグインとの比較

このフォークには複数の機能追加と互換性修正を加えています。

- Redmine 5～7 に対応
- Wiki ツールバーでの UNC、HTTP、Markdown、Textile リンクの挿入に対応
- モーダル画面に表示文字列のデコード機能を追加
- カスタムフィールドに「ネットワークフォルダ/ファイルパス」形式を追加し、UNC、HTTP、Markdown、Textile リンクの挿入に対応
- プラグインのファイル構成を見直し、言語ファイルの読み込みに対応
- Wiki 編集時に UNC パスを貼り付けた際に UNC マクロモーダルを自動表示する機能を追加
- Wiki エディタ内のカーソル付近の UNC マクロを自動検出して再編集を可能に
- UNC パスをクリップボードにコピーするボタンを追加（設定で表示有無切り替え可）
- メール通知での UNC パスのフルパス表示または `file://` リンク表示を切り替え可能にする設定を追加
   
## 動作環境

Redmine 5.0以降

## インストール方法

### 1. プラグインの設置

#### 1-1. Git を利用する場合

```console
cd $(REDMINE_HOME)/plugins
git clone https://github.com/sk-ys/redmine_wiki_unc_extended.git
cd $(REDMINE_HOME)
bundle exec rake redmine:plugins
```

#### 1-2. Git を利用しない場合

<https://github.com/sk-ys/redmine_wiki_unc_extended> からダウンロードし、
`$(REDMINE_HOME)/plugins/redmine_wiki_unc_extended` に展開して下さい。

### 2. 配置後の処理

- 配置後に Redmine を再起動します。
- データベースマイグレーションは不要です。

### オリジナルプラグインからの移行について

オリジナルの `redmine_wiki_unc` プラグインを利用していた場合は、まず既存のプラグインを削除して下さい。
その後、本プラグインをインストールして下さい。
マクロはオリジナルプラグインと互換性があります。既存の `{{unc(...)}}` 記法はそのまま利用可能です。

## 使い方

1. Wiki 記法が使える場所で、次のように `unc` マクロを書くことが出来ます。

   ```text
   {{unc(\\server-name\dir\to\file)}}
   ```

   パスは一般的にはエクスプローラーからコピーしたものを使用して下さい。
   パスが二重引用符 `"` で囲まれている場合は、引用符を削除して下さい。
   引用符がなくても、パス名には空白を含めることが可能です。

2. マクロを記述すると、次のような HTML が生成されます。

   ```html
   <a href="file://///server-name/dir/to/file">\\server-name\dir\to\file</a>
   ```

3. Wikiツールバーのボタンを使うことで、UNC、HTTP、Markdown、Textile 形式のリンクを挿入するダイアログが表示され、リンクと表示ラベルを設定可能です。

4. Wikiエディタでパスを貼り付けたり、テキストを選択したりしてUNCパスを挿入することが可能です。

5. 「ネットワークフォルダ/ファイルパス」形式のカスタムフィールドでも、Wiki と同様に UNC リンクを利用可能です。

## プラグイン設定

**管理 -> プラグイン -> Redmine Wiki UNC Extended -> 設定** を開きます。

- **メールにUNCパス全体を表示する**: メール通知時に UNC パス全体を文字列として表示します（`file://` リンクにはなりません）。
- **UNCパスのコピーボタンを表示する**: UNCリンクの横にコピーボタンを表示します。

## カスタムフィールドでの利用

新しいカスタムフィールドを追加する際に、「ネットワークフォルダ/ファイルパス」形式を選択して下さい。
次のリンク形式での利用が可能です。

### 入力例

```text
\\server-name\dir\to\file
https://www.redmine.org
[Redmine web site](https://www.redmine.org)
"Redmine web site":https://www.redmine.org
```

## アップデート方法

git を使ってインストールした場合は、次のコマンドで更新します。

```console
cd $(REDMINE_HOME)/plugins/redmine_wiki_unc_extended
git pull origin
```

更新後に Redmine を再起動します。

アーカイブ版でインストールした場合は、新しいアーカイブでインストール手順を
繰り返して下さい。事前にプラグインのバックアップを取ることをおすすめします。

## Tips

UNC のパスを表示せず、ラベルを指定できます。

```text
{{unc(\\server-name\dir\to\file, Label of the file)}}
```

この場合、次の HTML が生成されます。

```html
<a href="file://///server-name/dir/to/file">Label of the file</a>
```

Wikiのツールバーからリンクを作成できます。

![Wiki UNC toolbar](toolbar.png)

## ライセンス

このフォークは GNU General Public License v2.0 で公開しています。
なお、オリジナルのリポジトリにはライセンスが明記されていませんが、Redmine の GNU General Public License v2（GPLv2）に準拠しているとみなしています。
