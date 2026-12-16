"""Competitor and agent month claims: May beach guests, October beach guests, seasonal price."""
from load import A
a = A()
SW = {'beach-romance', 'honeymoon', 'winter-sun', 'slow-coast-healing', 'ayurveda-retreat', 'christmas'}  # south-west beach trips (w routes aside)
EAST = {'green-season-east', 'summer-island', 'summer-honeymoon', 'summer-family'}
m = (a.mon == 'May') & (a['first'] == 'beach') & a.real
print('May, Beach first, 7-16 n:', int(m.sum()), '| top trips', a[m].trip.value_counts().head(6).to_dict(), '| routes', a[m].route.value_counts().to_dict())
o = (a.mon == 'Oct') & (a['first'] == 'beach') & a.real
print('Oct, Beach first, 7-16 n:', int(o.sum()), '| east-coast trips', int((o & a.trip.isin(EAST)).sum()), '| top', a[o].trip.value_counts().head(6).to_dict())
# seasonal price: same group, tiles, nights, trip, route -> does price differ by month?
c = a[(a.g == 'couple') & (a.mon != 'none')]
k = c.groupby(['tiles', 'asked', 'trip', 'route', 'nights']).price.nunique()
print('couple combos', len(k), '| price differs by month in', int((k > 1).sum()))
