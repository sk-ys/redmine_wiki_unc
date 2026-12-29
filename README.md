# Redmine Wiki UNC Extended

This plugin creates UNC links to shared network files and folders in the Redmine Wiki editor.
It also supports HTTP, Markdown, and Textile links and can be used with custom fields.

This is a fork of the following plugin:

- Original: https://github.com/bearmini/redmine_wiki_unc

Thank you to Mr. Takashi Oguma.

## Comparison with the original plugin

This fork includes several feature additions and compatibility fixes.

- Supports Redmine 5 through 7
- Adds UNC, HTTP, Markdown, and Textile link insertion from the Wiki toolbar
- Adds display-text decoding to the modal dialog
- Adds a `Network folder/file path` custom field format that supports UNC, HTTP, Markdown, and Textile links
- Revises the plugin file structure and adds language file loading support
- Automatically opens the UNC macro modal when a UNC path is pasted while editing a Wiki page
- Detects an existing UNC macro near the cursor in the Wiki editor and allows it to be re-edited
- Adds a copy button for copying UNC paths to the clipboard (visibility can be configured)
- Adds settings to switch email notifications between a full UNC path and a `file://` link

## Requirements

Redmine 5.0 or later

## Installation

### 1. Place the plugin

#### 1-1. Using Git

```console
cd $(REDMINE_HOME)/plugins
git clone https://github.com/sk-ys/redmine_wiki_unc_extended.git
cd $(REDMINE_HOME)
bundle exec rake redmine:plugins
```

#### 1-2. Without Git

Download the plugin from
<https://github.com/sk-ys/redmine_wiki_unc_extended> and extract it into
`$(REDMINE_HOME)/plugins/redmine_wiki_unc_extended`.

### 2. After installation

- Restart Redmine after placing the plugin.
- A database migration is not required.

### Migration from the original plugin

If you are using the original `redmine_wiki_unc` plugin, remove the existing plugin first,
and then install this plugin.

The macro syntax is compatible with the original plugin, so existing
`{{unc(...)}}` notation can continue to be used.

## Usage

1. In a location that supports Wiki notation, write the `unc` macro:

   ```text
   {{unc(\\server-name\dir\to\file)}}
   ```

   The path is generally copied from Windows Explorer.
   If the path is enclosed in double quotation marks `"`, remove the quotation marks.
   Spaces can be included in the path even without quotation marks.

2. The macro generates HTML similar to the following:

   ```html
   <a href="file://///server-name/dir/to/file">\\server-name\dir\to\file</a>
   ```

3. The Wiki toolbar button opens a dialog for inserting UNC, HTTP, Markdown,
   and Textile links. The link and display label can be configured.

4. UNC paths can be pasted or selected in the Wiki editor and inserted as links.

5. UNC links can also be used with custom fields of the
   `Network folder/file path` format, in the same way as in Wiki notation.

## Plugin settings

Open **Administration -> Plugins -> Redmine Wiki UNC Extended -> Configure**.

- **Display full UNC path for email**: in email notifications, display the complete UNC path as text
  (it is not converted to a `file://` link).
- **Display copy link button for UNC paths**: display a copy button next to UNC links.

## Custom fields

When creating a custom field, select the `Network folder/file path` format.
The following link formats can be used.

### Input examples

```text
\\server-name\dir\to\file
https://www.redmine.org
[Redmine web site](https://www.redmine.org)
"Redmine web site":https://www.redmine.org
```

## Update

If the plugin was installed with Git, update it with:

```console
cd $(REDMINE_HOME)/plugins/redmine_wiki_unc_extended
git pull origin
```

Restart Redmine after updating.

If it was installed from an archive, repeat the installation steps with the
new archive. Taking a backup before updating is recommended.

## Tips

Instead of displaying the UNC path, specify a label:

```text
{{unc(\\server-name\dir\to\file, Label of the file)}}
```

In this case, the generated HTML is:

```html
<a href="file://///server-name/dir/to/file">Label of the file</a>
```

Links can be created from the Wiki toolbar.

![Wiki UNC toolbar](toolbar.png)

## License

This fork is distributed under the GNU General Public License v2.0.
Although the original repository did not specify a license, this plugin is considered to comply with the GNU General Public License v2 (GPLv2) of Redmine.
