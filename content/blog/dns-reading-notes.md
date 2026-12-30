---
title: DNSをなんとなく設定していたので、自分のドメインで名前解決の仕組みを確かめてみた
date: 2026-12-30
description: Software Designの読書をきっかけに、自分のドメインで名前解決、CNAME flattening、DNS onlyとProxiedの違いを確かめた記録。
tags: [DNS, Cloudflare, インフラ, 読書]
type: tech
book: software-design-2027-01
---

今朝は『Software Design 2027年1月号』の連載「ドメイン解体新書」第36回「サイトの公開停止」の裏側（谷口元紀さん）を読みました。

普段からCloudflareでDNSレコードを設定し、VercelやGitHub Pages、Workersなどを使ってサイトを公開しています。ただ、CNAMEとAレコードの違いや、DNS onlyとProxiedの使い分けについては、設定方法を知っていても、なぜそうするのかを十分には理解していませんでした。

そこで、記事をきっかけにDNSの仕組みを復習し、自分が運用しているドメインを使って実際に動きを確認してみました。

今回一番大きかった学びは、**ドメインの登録、DNSの名前解決、HTTPによるコンテンツ配信は別の仕組みであり、どこで何が行われているかを理解すれば、設定の理由も障害の原因も考えられるようになる**ということです。

[読んだ雑誌：Software Design 2027年1月号](https://gihyo.jp/magazine/SD/archive/2027/202701)

## 1. ドメインの登録と管理を、不動産に例えて考える

最初に引っかかったのは、レジストリ、レジストラ、レジストラントという似た名前でした。自分は名前と役割を結びつけて覚えるのが苦手だったので、不動産に例えて整理しました。

自分の `enludus.com` は、XServerでドメインを取得し、CloudflareでDNSを管理しています。

| 用語 | 自分のケース | 不動産でのイメージ |
| --- | --- | --- |
| ICANN | ドメイン名の仕組みを国際的に調整 | 登録の仕組みやルール |
| レジストリ | Verisign（.com） | 物件の登録台帳を管理する大家さん |
| レジストラ | XServer | 登録・契約更新の仲介窓口 |
| レジストラント | 自分 | 契約者・住人 |
| 権威DNS | Cloudflare | 住人が管理を任せた住所・部屋の案内係 |
| フルリゾルバ | 例：1.1.1.1 | 頼まれた住所を調べに行く人 |

.com、.netなどはgTLD（Generic Top-Level Domain）、.jpや.usは国別のccTLDです。

ここで重要なのは、サイトの閲覧時にXServerのサーバーを経由する必要はないということです。XServerはドメインの契約や、どのネームサーバーにDNS管理を委任するかの手続きを担当します。.comのDNS側にはCloudflareの権威DNSの情報が登録されているため、閲覧時はフルリゾルバが直接そこへ問い合わせます。

[ICANNのレジストラ一覧](https://www.icann.org/en/contracted-parties/accredited-registrars/list-of-accredited-registrars?country=Japan&page=1) / [IANAの.comの管理情報](https://www.iana.org/domains/root/db/com.html)

## 2. URLを指定してからHTTPリクエストが送られるまで

例えばJavaScriptで `fetch("https://api.example.com/users")` と書くと、普段は特にIPアドレスを意識しません。しかし、HTTPクライアントはURLからホスト名を取り出し、接続先のIPアドレスを調べてから通信します。

キャッシュがない場合、フルリゾルバはルートDNS、TLDのDNS、権威DNSに順に問い合わせます。

（キャッシュがない場合の一例）

```mermaid
sequenceDiagram
    accTitle: 名前解決からHTTP通信まで
    accDescr: キャッシュがない場合、フルリゾルバがルート、TLD、権威DNSに反復問い合わせし、ブラウザへIPを返す。その後HTTP通信を行う。
    participant B as ブラウザ・OS
    participant R as フルリゾルバ
    participant Root as ルートDNS
    participant T as .comのTLD DNS
    participant A as 権威DNS
    participant W as Web配信先
    B->>R: api.example.com のIPは？
    R->>Root: .comの問い合わせ先は？
    Root-->>R: .comのDNSを案内
    R->>T: example.comの権威DNSは？
    T-->>R: 権威DNSを案内
    R->>A: api.example.com のA/AAAAは？
    A-->>R: IPへの回答（A/AAAAなど）
    R-->>B: 最終的なIPアドレス
    B->>W: 接続・TLS・HTTPリクエスト
    W-->>B: コンテンツ
```

このように、クライアントはフルリゾルバに最終回答まで調べてほしいと頼みます。これが **再帰問い合わせ（recursive query）** です。フルリゾルバが各DNSから次の問い合わせ先の案内を受け取り、順番に聞いていくのが **反復問い合わせ（iterative query）** です。

フルリゾルバに有効なキャッシュがあれば、すべてのDNSを毎回巡回する必要はありません。TLSやHTTPといった、その先の通信も別の段階です。

[Cloudflare：DNSの仕組み](https://www.cloudflare.com/learning/dns/what-is-dns/)

## 3. A、AAAA、CNAMEと、キャッシュのTTLを確認する

| レコード | 意味 |
| --- | --- |
| A (Address) | ホスト名をIPv4アドレスに対応させる |
| AAAA (Quad A) | ホスト名をIPv6アドレスに対応させる |
| CNAME (Canonical Name) | ホスト名の別名を別のホスト名に対応させる |
| NS (Name Server) | DNSゾーンを担当するネームサーバーを示す |
| MX (Mail Exchange) | メールの受け取り先を示す |
| SOA (Start of Authority) | DNSゾーンの管理情報を示す |

Aは住所そのもの、CNAMEは別の名前への案内、というイメージです。CNAMEはHTTPのリダイレクトではありません。DNSで最終的なIPを調べた後、HTTPクライアントが元のホスト名やパスを使って通信します。

また、TTL（Time To Live）はDNSレコードをキャッシュしてよい時間のことで、TLS証明書の有効期間とは異なります。これも自分の中で混同していました。

### WindowsのPowerShellで実際に問い合わせてみた

macOS/Linuxでは `dig`、Windowsでは標準のPowerShellコマンド `Resolve-DnsName` が使えます。

```powershell
Resolve-DnsName enludus.com -Type A -Server 1.1.1.1
Resolve-DnsName enludus.com -Type NS
```

最初のコマンドではAレコードが2つ、TTLが300秒（5分）と表示されました。次のコマンドで、Cloudflareのネームサーバー2つが権威DNSとして登録されていることも分かりました。さらにAdditionalセクションにはネームサーバー自体のIPアドレスが含まれていました。

TTLの値はキャッシュされた回答の場合、残り時間を表します。リゾルバの回答が異なる場合はキャッシュの状態や配信側の振り分けなども考える必要があり、IPが違うだけでは障害とは限りません。

macOSなら `dig +trace enludus.com` で、委任をルートから追跡することもできます。今回はWindowsで実際に確認したので、dig自体はまだ実行していません。

[Cloudflare：DNSレコードの種類](https://developers.cloudflare.com/dns/manage-dns-records/reference/dns-record-types/) / [DNS Resolverのトラブルシューティング](https://developers.cloudflare.com/1.1.1.1/troubleshooting/)

## 4. 同じCNAMEなのに、なぜDNSの回答が違うのか

Cloudflareの管理画面を確認すると、`enludus.com` と `www.enludus.com` はどちらも同じVercelのホスト名を指すCNAMEで、DNS onlyになっていました。

しかしPowerShellで両方のAレコードを問い合わせると違いがありました。

```powershell
Resolve-DnsName enludus.com -Type A -Server 1.1.1.1
Resolve-DnsName www.enludus.com -Type A -Server 1.1.1.1
```

| 問い合わせ | 実際に表示された結果 |
| --- | --- |
| enludus.com | Aレコード2件 |
| www.enludus.com | CNAME 1件、参照先のAレコード2件 |

この結果から、CloudflareのCNAME flatteningについて理解できました。

通常のDNSでは、CNAMEと他の通常のレコードを同じ名前に共存させることができません。ゾーンの頂点（apex）である `enludus.com` にはNSやSOAが存在し、自分の場合はMXも設定しているため、通常のCNAMEをそのまま公開することができません。

Cloudflareは管理画面上でCNAMEを設定できるようにしつつ、参照先を解決したIPアドレスをA/AAAAとして回答します。これがCNAME flatteningです。

```mermaid
flowchart TD
    accTitle: CNAME flatteningの有無
    accDescr: apexではCloudflareが参照先の名前を解決しAまたはAAAAを返す。wwwではCNAMEを返しフルリゾルバが参照先を解決する。
    subgraph Apex["enludus.com"]
      A["Cloudflareの権威DNS"] --> B["参照先を解決"]
      B --> C["A / AAAAを回答"]
    end
    subgraph WWW["www.enludus.com"]
      D["Cloudflareの権威DNS"] --> E["CNAMEを回答"]
      E --> F["フルリゾルバが参照先を解決"]
    end
```

Vercel側のホスト名に対応するIPが変わっても、管理者がIPを直接指定し直さなくて済むという利点があります（DNSキャッシュの更新にかかる時間は考慮が必要です）。

また、フルリゾルバを介さずCloudflareの権威DNSに対して直接、再帰を要求せずに問い合わせることもできました。PowerShellの `-NoRecursion` は「最終回答まで他のDNSを調べに行く必要はない」という指定です。

[Cloudflare：CNAME flattening](https://developers.cloudflare.com/dns/cname-flattening/)

## 5. DNS onlyとProxiedを、理由から選択する

これまで一番何となく選んでいたのが、CloudflareのDNS管理画面にある灰色の雲（DNS only）とオレンジの雲（Proxied）です。

```mermaid
flowchart TD
    accTitle: DNS onlyとProxiedのHTTP通信経路
    accDescr: DNS onlyではホスティング先のIPに直接HTTP接続する。ProxiedではCloudflareのエッジIPへHTTP接続し、Cloudflareが配信先へ転送する。
    subgraph A["DNS only"]
      B["ブラウザ"] -. "DNS問い合わせ" .-> C["Cloudflare DNS"]
      C -. "配信先のIP" .-> B
      B -->|"HTTP"| D["ホスティングサービス"]
    end
    subgraph E["Proxied"]
      F["ブラウザ"] -. "DNS問い合わせ" .-> G["Cloudflare DNS"]
      G -. "CloudflareのIP" .-> F
      F -->|"HTTP"| H["Cloudflareエッジ"]
      H -->|"転送"| I["ホスティングサービス"]
    end
```

ProxiedではCloudflareがリバースプロキシとしてHTTP通信の間に入り、キャッシュ、WAF、DDoS対策などを適用できます。通常のDNS問い合わせではオリジンサーバーのIPを直接公開しないという利点もあります。ただし、他の経路からオリジンIPが知られた場合に直接接続を自動的に防ぐわけではありません。

それなら常にProxiedでいいのではないかと思いましたが、Vercelは既にCDNや配信の仕組みを持っています。Cloudflareを追加するとキャッシュが二重になったり、TLS証明書の検証やクライアントの識別に影響したりすることがあります。Vercel自身も、通常は自社CDNへ直接接続する方針を推奨しています。

自分の梅田地下マップはGitHub Pagesで配信しています。PowerShellで実際にHTTPヘッダーを調べました。

```powershell
curl.exe -I https://umeda.enludus.com
```

FastlyのリクエストIDが返ってきて、GitHub Pagesの配信経路にもCDNが存在することを自分のサイトで確認できました。なお、リクエストIDはFastlyを通ったことの手掛かりであり、それだけでキャッシュヒットを証明するわけではありません。

また、ローカルで動くサービスを公開する用途では、Cloudflare Tunnelという方法も使っています。TunnelはDNSレコードの別の種類というよりも、Cloudflareとローカルのサーバーを接続する暗号化された通路です。公開ホスト名のDNS設定には内部的にCNAMEが使われます。

| 配信先 | 今回理解した選定の理由 |
| --- | --- |
| Vercel | DNS onlyを基本に、Vercelの配信基盤を利用 |
| GitHub Pages | DNS onlyでもCDNによる静的コンテンツ配信が使える |
| Cloudflare Workers / Pages | Cloudflareの配信ネットワークと統合されている |
| 自宅サーバー・一般的なHTTPオリジン | ProxiedやTunnelを使う価値がある。要件に応じて選択 |
| メールやSSH等 | 通常のCloudflare HTTPプロキシでは扱えないため、対応する方式を選択 |

[Cloudflare：Proxy statusの使い分け](https://developers.cloudflare.com/dns/proxy-status/use-cases/) / [Vercel：Reverse Proxy](https://vercel.com/docs/security/reverse-proxy) / [GitHub：PagesのCDN構成](https://github.blog/news-insights/rearchitecting-github-pages/) / [Cloudflare：Tunnel routing](https://developers.cloudflare.com/tunnel/concepts/routing/)

この話を踏まえてCloudflare WorkersとPagesの管理画面を見直すと、Workersでは静的アセットやAPI、ルート、カスタムドメインを同じサービスの設定として把握しやすいことにも気づきました。Pagesにもプロジェクトごとの管理画面がありますが、自分の開発では管理対象をまとめられるWorkersの方が分かりやすいと感じました。

## 6. サイトが公開停止されたとき、どこを調べるのか

もともと読んだ記事のテーマに戻ります。サイトが閲覧できない原因は、Webサーバーが停止した場合だけではありません。

| 層 | 起こり得ること | 確認先 |
| --- | --- | --- |
| ブラウザ | 危険なサイトとして警告される | 警告の内容・ブラウザの安全性サービス |
| フルリゾルバ・権威DNS | 名前が解決できない、エラーが返る | DNS問い合わせ・Cloudflare |
| ドメイン登録 | 期限切れ・登録停止・委任の問題 | XServer・RDAPの登録状態 |
| HTTP・ホスティング | 403、503、コンテンツ停止など | HTTPヘッダー・ログ・配信先の管理画面 |

ドメイン登録の状態には、レジストラが設定するclientHold、レジストリが設定するserverHoldなどがあります。HoldはDNSの委任の停止に関わる状態で、更新や移管を禁止する別のロックとは区別する必要があります。

また、ICANNの契約上のDNS Abuseは、マルウェア、ボットネット、フィッシング、ファーミング、およびこれらを拡散するスパムを指します。単に違法なコンテンツがあるという問題と完全に同じではありません。例えば、正常なサイトであっても乗っ取られてフィッシングに利用される可能性があります。

もしドメイン単位で停止されると、自分のように複数のサービスを同一ドメイン配下のサブドメインで運用している場合、無関係なサービスやメールにも影響が及ぶ可能性があります。そのため、個別の問題への適切な措置や、復旧・被害拡大防止の手順も考えておきたいです。

今後は、各サービスのDNS管理先、ホスティング先、登録更新、障害対応窓口、HTTPとDNSの切り分け手順を整理しておこうと思います。

[ICANN：EPP Status Codes](https://www.icann.org/resources/pages/epp-status-codes-2014-06-16-en) / [ICANN：DNS Abuse](https://www.icann.org/en/icann-acronyms-and-terms/domain-name-system-abuse-en) / [ICANN Lookup（登録情報の確認）](https://lookup.icann.org/)

## おわりに

最初は基礎の復習くらいのつもりで読み始めましたが、普段使っているCloudflareのDNS管理画面を開いて、自分のサービスに対して実際に問い合わせてみると、思った以上に理解していなかった部分が見つかりました。

これまでサービスのドキュメントやAIに教えてもらった設定をそのまま採用することもありました。設定できたからといって、仕組みまで理解できているわけではありません。

これからは、DNS onlyかProxiedかを選択するときにも、配信基盤の役割やネットワークの経路、障害が起きたときにどこを見るべきかを考えて判断できます。そうした少しずつの理解が、普段の開発における思考の漏れを補ってくれると思います。

久々に技術誌を買って読んでみましたが、既に使っている技術の背景を学び直すのも面白いですね。
